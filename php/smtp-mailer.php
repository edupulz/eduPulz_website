<?php
/**
 * Lightweight Pure-PHP SMTP STARTTLS Mailer (Zero External Dependencies)
 */

require_once __DIR__ . '/config.php';

function smtpReadResponse($socket): string
{
    $response = '';
    while ($line = fgets($socket, 515)) {
        $response .= $line;
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    return $response;
}

function smtpExpect($socket, string $expectedCode): void
{
    $response = smtpReadResponse($socket);
    if (substr($response, 0, 3) !== $expectedCode) {
        throw new RuntimeException('SMTP error (expected ' . $expectedCode . '): ' . trim($response));
    }
}

function smtpCommand($socket, string $command, string $expectedCode): void
{
    fwrite($socket, $command . "\r\n");
    smtpExpect($socket, $expectedCode);
}

function encodeMimeHeader(string $text): string
{
    if (preg_match('/[^\x20-\x7E]/', $text)) {
        return '=?UTF-8?B?' . base64_encode($text) . '?=';
    }
    return $text;
}

function sendSmtpMail(
    string $toEmail,
    string $subject,
    string $htmlBody,
    string $textBody,
    string $replyToEmail = '',
    string $replyToName = ''
): void {
    $host = SMTP_HOST;
    $port = (int) SMTP_PORT;
    $username = SMTP_USERNAME;
    $password = str_replace(' ', '', SMTP_PASSWORD);

    $context = stream_context_create([
        'ssl' => [
            'verify_peer'       => true,
            'verify_peer_name'  => true,
            'allow_self_signed' => false,
        ],
    ]);

    $socket = @stream_socket_client(
        "tcp://{$host}:{$port}",
        $errno,
        $errstr,
        20,
        STREAM_CLIENT_CONNECT,
        $context
    );

    if (!$socket) {
        throw new RuntimeException("Unable to connect to SMTP server: {$errstr} ({$errno})");
    }

    stream_set_timeout($socket, 20);

    try {
        smtpExpect($socket, '220');

        $serverName = $_SERVER['SERVER_NAME'] ?? 'edupulz.com';
        smtpCommand($socket, "EHLO {$serverName}", '250');
        smtpCommand($socket, 'STARTTLS', '220');

        $cryptoEnabled = stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
        if (!$cryptoEnabled) {
            throw new RuntimeException('Failed to enable TLS encryption on SMTP connection.');
        }

        smtpCommand($socket, "EHLO {$serverName}", '250');
        smtpCommand($socket, 'AUTH LOGIN', '334');
        smtpCommand($socket, base64_encode($username), '334');
        smtpCommand($socket, base64_encode($password), '235');

        smtpCommand($socket, 'MAIL FROM:<' . SMTP_FROM_EMAIL . '>', '250');
        smtpCommand($socket, 'RCPT TO:<' . $toEmail . '>', '250');
        smtpCommand($socket, 'DATA', '354');

        $boundary = 'eduPulz_' . bin2hex(random_bytes(12));
        $headers = [
            'Date: ' . date('r'),
            'From: ' . encodeMimeHeader(SMTP_FROM_NAME) . ' <' . SMTP_FROM_EMAIL . '>',
            'To: <' . $toEmail . '>',
            'Subject: ' . encodeMimeHeader($subject),
            'MIME-Version: 1.0',
            'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        ];

        if ($replyToEmail !== '' && filter_var($replyToEmail, FILTER_VALIDATE_EMAIL)) {
            $safeReplyName = $replyToName !== '' ? encodeMimeHeader($replyToName) . ' ' : '';
            $headers[] = 'Reply-To: ' . $safeReplyName . '<' . $replyToEmail . '>';
        }

        $body  = implode("\r\n", $headers) . "\r\n\r\n";
        $body .= "--{$boundary}\r\n";
        $body .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $body .= "Content-Transfer-Encoding: base64\r\n\r\n";
        $body .= chunk_split(base64_encode($textBody)) . "\r\n";
        $body .= "--{$boundary}\r\n";
        $body .= "Content-Type: text/html; charset=UTF-8\r\n";
        $body .= "Content-Transfer-Encoding: base64\r\n\r\n";
        $body .= chunk_split(base64_encode($htmlBody)) . "\r\n";
        $body .= "--{$boundary}--\r\n";

        // Dot-stuffing per RFC 5321
        $body = preg_replace('/^\./m', '..', $body);
        fwrite($socket, $body . "\r\n.\r\n");
        smtpExpect($socket, '250');

        smtpCommand($socket, 'QUIT', '221');
    } finally {
        fclose($socket);
    }
}
