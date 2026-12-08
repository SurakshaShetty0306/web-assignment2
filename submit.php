<?php
// submit.php - receives the form data, checks it again, and prints a nice result card.

date_default_timezone_set("Asia/Kolkata");   // so the date and time are in Indian time

// Only accept data sent with POST (not by typing the address in the browser)
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo '<div class="error-box">Please use the registration form.</div>';
    exit;
}

// Function to clean text. htmlspecialchars stops people from putting
// HTML or JavaScript code in the form (this is called XSS protection).
function clean($value) {
    return htmlspecialchars(trim($value), ENT_QUOTES, "UTF-8");
}

// Read values sent by the form. "?? ''" means: use empty text if it is missing.
$name       = clean($_POST["name"]       ?? "");
$email      = clean($_POST["email"]      ?? "");
$phone      = clean($_POST["phone"]      ?? "");
$college    = clean($_POST["college"]    ?? "");
$department = clean($_POST["department"] ?? "");
$year       = clean($_POST["year"]       ?? "");
$technology = clean($_POST["technology"] ?? "");
$reason     = clean($_POST["reason"]     ?? "");   // optional

// The allowed choices. If someone sends any other value, we reject it.
$departments  = ["Computer Science (CSE)", "Information Science (ISE)", "Electronics (ECE)", "Mechanical", "Civil", "Other"];
$years        = ["1st year", "2nd year", "3rd year", "4th year"];
$technologies = ["Java", "Python", "Web Development", "AI &amp; ML"];   // & becomes &amp; after clean()

// ---- Server side validation (JavaScript can be bypassed, so PHP checks too) ----
$errors = [];
if (strlen($name) < 3)                              $errors[] = "Name is too short.";
if (!filter_var($email, FILTER_VALIDATE_EMAIL))     $errors[] = "Email is not valid.";
if (!preg_match("/^[6-9][0-9]{9}$/", $phone))       $errors[] = "Phone must be 10 digits.";
if (strlen($college) < 3)                           $errors[] = "College name is missing.";
if (!in_array($department, $departments))           $errors[] = "Select a valid department.";
if (!in_array($year, $years))                       $errors[] = "Select a valid year of study.";
if (!in_array($technology, $technologies))          $errors[] = "Select a technology.";
if (strlen($reason) > 400)                          $errors[] = "Reason is too long.";

// If there are errors, send them back and stop.
if (count($errors) > 0) {
    http_response_code(400);
    echo '<div class="error-box"><strong>Please fix these:</strong><ul>';
    foreach ($errors as $e) { echo "<li>$e</li>"; }
    echo "</ul></div>";
    exit;
}

// If the optional box is empty, show a dash.
if ($reason === "") { $reason = "-"; }

// Make a simple registration number and a nicer date
$regNo = "WS" . date("Ymd") . rand(1000, 9999);
$now   = date("d M Y, h:i A");

// ---- Print the success card (this HTML goes back to jQuery) ----
?>
<div class="success-box">
  <strong>Registration successful!</strong><br>
  Your registration number is <b><?php echo $regNo; ?></b>
</div>

<table class="result-table">
  <tr><th>Full name</th><td><?php echo $name; ?></td></tr>
  <tr><th>Email</th><td><?php echo $email; ?></td></tr>
  <tr><th>Phone</th><td><?php echo $phone; ?></td></tr>
  <tr><th>College</th><td><?php echo $college; ?></td></tr>
  <tr><th>Department</th><td><?php echo $department; ?></td></tr>
  <tr><th>Year of study</th><td><?php echo $year; ?></td></tr>
  <tr><th>Preferred technology</th><td><span class="tag"><?php echo $technology; ?></span></td></tr>
  <tr><th>Why attend</th><td><?php echo nl2br($reason); ?></td></tr>
  <tr><th>Registered on</th><td><?php echo $now; ?></td></tr>
</table>

<button type="button" id="printBtn" class="btn no-print">Print</button>
<button type="button" id="newBtn" class="btn light no-print">New registration</button>
