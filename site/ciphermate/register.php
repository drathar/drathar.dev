<?php
// Emails a playtest sign-up to me. Nothing is stored on the server.
// shortcut: no limit on how often it can be called, add one if junk arrives.
const ME = 'hello@drathar.dev';

function answer(int $status, string $text): never {
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    exit($text);
}

function field(string $name): string {
    $value = $_POST[$name] ?? '';
    return is_string($value) ? trim($value) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ./', true, 303);
    exit;
}

$joined = 'You’re on the list. Look for an invitation in your inbox in the next day or two.';
// People can't see this field, so only a bot fills it in.
if (field('website') !== '') answer(200, $joined);

$email = filter_var(field('email'), FILTER_VALIDATE_EMAIL);
if (!$email) answer(422, 'That email address doesn’t look right. Please go back and check it.');
$name = substr(preg_replace('/[\x00-\x1F\x7F]+/', ' ', field('name')), 0, 320);

$sent = mail(ME, "Ciphermate playtest: $email", "Google account: $email\nName: " . ($name ?: 'not given') . "\n", [
    'From' => 'Ciphermate playtest <' . ME . '>',
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding' => '8bit',
], '-f' . ME);

if (!$sent) answer(502, 'That didn’t go through. Please write to ' . ME . ' instead, and I’ll add you.');
answer(200, $joined);
