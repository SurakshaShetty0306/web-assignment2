// This file does 3 things:
//  (1) checks the form (validation)
//  (2) sends the data to submit.php using AJAX (without reloading the page)
//  (3) shows the answer from PHP on the same page

$(document).ready(function () {

  // Helper: show an error under a field and make its border red
  function showError(id, message) {
    $("#err-" + id).text(message);
    $("#" + id).addClass("invalid");
  }

  // Helper: remove all old errors
  function clearErrors() {
    $(".error").text("");
    $(".invalid").removeClass("invalid");
  }

  // Character counter for the optional "why" box.
  // "input" event runs every time the user types.
  $("#reason").on("input", function () {
    $("#charCount").text($(this).val().length);
  });

  // ---------- (1) VALIDATION ----------
  // Returns true if everything is correct, otherwise false.
  function validateForm() {
    clearErrors();
    var ok = true;

    // .trim() removes spaces at the start and end
    var name = $("#name").val().trim();
    var email = $("#email").val().trim();
    var phone = $("#phone").val().trim();
    var college = $("#college").val().trim();

    if (name.length < 3) { showError("name", "Enter your full name (at least 3 letters)."); ok = false; }

    // A regular expression (pattern) to check email format like a@b.com
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) { showError("email", "Enter a valid email."); ok = false; }

    // Indian mobile numbers: 10 digits, starting with 6, 7, 8 or 9
    var phonePattern = /^[6-9][0-9]{9}$/;
    if (!phonePattern.test(phone)) { showError("phone", "Enter a valid 10 digit phone number."); ok = false; }

    if (college.length < 3) { showError("college", "Enter your college name."); ok = false; }
    if ($("#department").val() === "") { showError("department", "Select your department."); ok = false; }
    if ($("#year").val() === "") { showError("year", "Select your year of study."); ok = false; }

    // :checked finds the selected radio button
    if ($("input[name='technology']:checked").length === 0) {
      showError("technology", "Select one technology."); ok = false;
    }
    return ok;
  }

  // ---------- (2) SEND DATA ON BUTTON CLICK ----------
  $("#submitBtn").click(function () {
    if (!validateForm()) { return; }          // stop if there are mistakes

    // Disable the button while we wait, so it is not clicked twice.
    $("#submitBtn").prop("disabled", true).text("Please wait...");

    $.ajax({
      url: "submit.php",                      // the PHP file that will receive the data
      type: "POST",                           // send the data in the POST way
      data: $("#regForm").serialize(),        // pack all form fields into one string
      success: function (html) {              // runs when the server answers OK
        // If the host does not run PHP, it sends back the raw PHP code. Catch that case.
        if (html.indexOf("<?php") !== -1 || html.indexOf("registration number") === -1) {
          showProblem("The server did not run PHP. Host this on a PHP server (not GitHub Pages or a plain file).");
          return;
        }
        $("#regForm").slideUp();              // hide the form
        $("#result").hide().html(html).fadeIn(); // put PHP's answer on the page
      },
      error: function (xhr) {                 // runs if PHP says there is an error, or no server
        if (xhr.responseText && xhr.status !== 0 && xhr.responseText.indexOf("error-box") !== -1) {
          $("#result").html(xhr.responseText).fadeIn();   // PHP's own error list
        } else {
          showProblem("Could not reach submit.php. Run this with 'php -S localhost:8000' or open the hosted link. Double-clicking index.html will not work.");
        }
      },
      complete: function () {                 // runs after success OR error
        $("#submitBtn").prop("disabled", false).text("Register");
      }
    });
  });

  // Shows a red message box on the page when something goes wrong.
  function showProblem(message) {
    $("#result").html('<div class="error-box">' + message + '</div>').fadeIn();
  }

  // ---------- Clear button ----------
  $("#resetBtn").click(function () {
    $("#regForm")[0].reset();                 // empty all fields
    $("#charCount").text(0);
    clearErrors();
    $("#result").empty();
  });

  // ---------- (3) Buttons inside the PHP result ----------
  // The result card is created later, so we use "on" with the parent (#result).
  $("#result").on("click", "#printBtn", function () { window.print(); });
  $("#result").on("click", "#newBtn", function () {
    $("#result").empty();
    $("#regForm")[0].reset();
    $("#charCount").text(0);
    $("#regForm").slideDown();
  });
});
