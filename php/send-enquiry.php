<?php
/**
 * eduPulz Unified Form Enquiry Handler (Contact & Book a Demo)
 * 1. Sends new enquiry notification to ADMIN_NOTIFY_EMAIL (vijayantech16@gmail.com)
 * 2. Sends thank-you greeting email to the user's submitted email address
 */

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

require_once __DIR__ . '/smtp-mailer.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!is_array($data)) {
    $data = $_POST;
}

function cleanField(array $source, string $key, int $maxLen = 500): string
{
    $val = isset($source[$key]) ? trim((string) $source[$key]) : '';
    $val = str_replace(["\r", "\n"], ' ', $val);
    return mb_substr($val, 0, $maxLen, 'UTF-8');
}

function cleanMessage(array $source, string $key, int $maxLen = 3000): string
{
    $val = isset($source[$key]) ? trim((string) $source[$key]) : '';
    return mb_substr($val, 0, $maxLen, 'UTF-8');
}

$formType = cleanField($data, 'form_type', 30);
if (!in_array($formType, ['demo', 'contact'], true)) {
    $formType = 'contact';
}

$name     = cleanField($data, 'name', 150);
$phone    = cleanField($data, 'phone', 60);
$email    = cleanField($data, 'email', 180);
$role     = cleanField($data, 'role', 120);
$school   = cleanField($data, 'school', 220);
$location = cleanField($data, 'location', 180);
$interest = cleanField($data, 'interest', 180);
$message  = cleanMessage($data, 'message', 3000);

if ($name === '' || $phone === '' || $school === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please fill in all required fields.']);
    exit;
}

if ($formType === 'contact' && ($email === '' || $location === '')) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please enter your email and school district/state.']);
    exit;
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

$esc = static function (string $s): string {
    return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
};

$formLabel = $formType === 'demo' ? 'Free Demo Request' : 'Contact Enquiry';
$adminSubject = "New eduPulz {$formLabel} – {$school}";

$rows = [
    'Enquiry Type' => $formLabel,
    'Name'         => $name,
    'Role'         => $role !== '' ? $role : '—',
    'School Name'  => $school,
    'Phone / WhatsApp' => $phone,
    'Email'        => $email !== '' ? $email : 'Not provided',
];

if ($formType === 'demo' && $interest !== '') {
    $rows['Focus Area'] = $interest;
}
if ($location !== '') {
    $rows['District & State'] = $location;
}
if ($message !== '') {
    $rows['Message'] = $message;
}

$tableRowsHtml = '';
$plainLines = ["New eduPulz {$formLabel}", str_repeat('-', 40)];

foreach ($rows as $label => $val) {
    $plainLines[] = "{$label}: {$val}";
    $formattedVal = nl2br($esc($val));
    $tableRowsHtml .= '
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #E6EEF9;font-weight:700;color:#101E38;width:36%;font-size:14px;">' . $esc($label) . '</td>
        <td style="padding:10px 14px;border-bottom:1px solid #E6EEF9;color:#3E4C66;font-size:14px;">' . $formattedVal . '</td>
      </tr>';
}

$adminHtml = '
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#F3F7FD;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;border:1px solid #DCE7F8;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#325298 0%,#182C59 100%);padding:24px 28px;color:#FFFFFF;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#B4D6FA;font-weight:700;">EDUPULZ WEBSITE ENQUIRY</p>
      <h1 style="margin:0;font-size:22px;font-weight:700;">New ' . $esc($formLabel) . '</h1>
    </div>
    <div style="padding:24px 28px;">
      <table style="width:100%;border-collapse:collapse;">' . $tableRowsHtml . '</table>
      <p style="margin:20px 0 0;font-size:12px;color:#64748B;">Submitted on ' . date('d M Y, h:i A T') . '</p>
    </div>
  </div>
</body>
</html>';

$adminText = implode("\n", $plainLines) . "\n\nSubmitted on " . date('d M Y, h:i A T');

try {
    // 1. Send new enquiry notification to admin
    sendSmtpMail(
        ADMIN_NOTIFY_EMAIL,
        $adminSubject,
        $adminHtml,
        $adminText,
        $email,
        $name
    );

    // 2. Send thank-you greeting to user if email is provided
    if ($email !== '') {
        $userSubject = $formType === 'demo'
            ? 'Thank You for Requesting an eduPulz Live Demo'
            : 'Thank You for Contacting eduPulz';

        $userHtml = '
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#F3F7FD;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;border:1px solid #DCE7F8;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#325298 0%,#182C59 100%);padding:26px 28px;color:#FFFFFF;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#B4D6FA;font-weight:700;">EDUPULZ SMART SCHOOL ERP</p>
      <h1 style="margin:0;font-size:22px;font-weight:700;">Thank You, ' . $esc($name) . '!</h1>
    </div>
    <div style="padding:26px 28px;color:#3E4C66;font-size:15px;line-height:1.65;">
      <p style="margin:0 0 14px;">We have received your <strong>' . $esc(strtolower($formLabel)) . '</strong> for <strong>' . $esc($school) . '</strong>.</p>
      <p style="margin:0 0 16px;">Our eduPulz onboarding specialist will connect with you shortly on <strong>' . $esc($phone) . '</strong> to assist your institution.</p>
      <div style="padding:14px 16px;border-radius:12px;background:#F8FAFE;border:1px solid #E2ECF9;margin-bottom:18px;font-size:13.5px;">
        <strong style="color:#0D182E;display:block;margin-bottom:4px;">Need immediate assistance?</strong>
        Phone: +91 98409 62424 / 90475 62424<br>
        Email: support@edupulz.com
      </div>
      <p style="margin:0;color:#64748B;font-size:13px;">Warm regards,<br><strong style="color:#101E38;">The eduPulz Team</strong><br>Powered by VijayanTech</p>
    </div>
  </div>
</body>
</html>';

        $userText = "Hello {$name},\n\n"
            . "Thank you for reaching out to eduPulz regarding {$school}.\n"
            . "We have received your {$formLabel} and our onboarding specialist will contact you shortly on {$phone}.\n\n"
            . "Need immediate assistance?\n"
            . "Phone: +91 98409 62424 / 90475 62424\n"
            . "Email: support@edupulz.com\n\n"
            . "Warm regards,\nThe eduPulz Team (Powered by VijayanTech)";

        sendSmtpMail(
            $email,
            $userSubject,
            $userHtml,
            $userText,
            ADMIN_NOTIFY_EMAIL,
            'eduPulz Support'
        );
    }

    echo json_encode([
        'success' => true,
        'message' => $email !== ''
            ? 'Your enquiry has been sent! A confirmation greeting has also been sent to your email.'
            : 'Your enquiry has been sent! Our onboarding team will reach out shortly.',
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Unable to send email automatically right now. Please use the email button below or call +91 98409 62424.',
    ]);
}
