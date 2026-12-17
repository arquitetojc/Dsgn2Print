/*
 * Student Name: Jose-Claudio Oliveira
 * Student ID: 041 008 759
 * Course: CST8117 - Cross-Platform Web Design
 * Semester: Fall/2026
 * Assignment: Online Store
 * Date Submitted: 30/Nov/2026
 */

$(document).ready(function () {
  const form = $("#contactForm");
  const name = $("#contactName");
  const email = $("#contactEmail");
  const confirmEmail = $("#confirmEmail");
  const phone = $("#contactPhone");
  const birthDate = $("#birthDate");
  const comments = $("#contactComments");
  const consent = $("#termsConsent");
  const formMessage = $("#contactFormMessage");
  const fieldMessageIds = {
    contactName: "#nameMsg",
    contactEmail: "#emailMsg",
    confirmEmail: "#confirmEmailMsg",
    contactPhone: "#phoneMsg",
    birthDate: "#birthDateMsg",
    contactComments: "#commentsMsg",
    termsConsent: "#consentMsg"
  };

  name.after('<small id="nameMsg" class="field-message form-text"></small>');
  email.after('<small id="emailMsg" class="field-message form-text"></small>');
  confirmEmail.after('<small id="confirmEmailMsg" class="field-message form-text"></small>');
  phone.after('<small id="phoneMsg" class="field-message form-text"></small>');
  birthDate.after('<small id="birthDateMsg" class="field-message form-text"></small>');
  comments.after('<small id="commentsMsg" class="field-message form-text"></small>');
  consent.closest(".form-check").after('<small id="consentMsg" class="field-message form-text"></small>');

  $(".field-message").hide();

  const today = new Date();
  const todayValue = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  birthDate.attr("min", "1920-01-01").attr("max", todayValue);

  /* VALIDATION FUNCTIONS */

  function showFieldMessage(field, message, isValid) {
    const messageId = fieldMessageIds[field.attr("id")];

    $(messageId)
      .text(message)
      .toggleClass("text-danger", !isValid)
      .toggleClass("text-success", isValid)
      .show();
    field
      .toggleClass("is-invalid", !isValid)
      .toggleClass("is-valid", isValid)
      .attr("aria-invalid", String(!isValid));

    return isValid;
  }

  function validateName() {
    const value = String(name.val() ?? "").trim();

    if (!value) {
      return showFieldMessage(name, "Name is required.", false);
    }

    return showFieldMessage(name, "Name looks good.", true);
  }

  /* Previously isValidEmail */
  
  function validateEmail() {
    const value = String(email.val() ?? "").trim();
    const emailPattern = /^[A-Za-z][A-Za-z0-9._-]{1,}@[A-Za-z0-9._-]{1,}\.[A-Za-z0-9._-]{2,}$/;

    if (!value) {
      return showFieldMessage(email, "Email is required.", false);
    }
    if (!emailPattern.test(value)) {
      return showFieldMessage(email, "Enter a valid email address.", false);
    }

    return showFieldMessage(email, "Email looks valid.", true);
  }

  function validateConfirmEmail() {
    const value = String(confirmEmail.val() ?? "").trim();
    const emailValue = String(email.val() ?? "").trim();

    if (!value) {
      return showFieldMessage(confirmEmail, "Please confirm your email address.", false);
    }
    if (!validateEmail()) {
      return showFieldMessage(confirmEmail, "Enter a valid email address above first.", false);
    }
    if (value.toLowerCase() !== emailValue.toLowerCase()) {
      return showFieldMessage(confirmEmail, "Email addresses do not match.", false);
    }

    return showFieldMessage(confirmEmail, "Email addresses match.", true);
  }

  function validatePhone() {
    const value = String(phone.val() ?? "").trim();
    const digits = value.replace(/\D/g, "");
    const allowedCharacters = /^\+?[\d\s().-]+$/.test(value);
    const validLength = digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));

    if (!value) {
      return showFieldMessage(phone, "Phone number is required.", false);
    }
    if (!allowedCharacters || !validLength) {
      return showFieldMessage(phone, "Enter a valid 10-digit phone number, with an optional +1 country code.", false);
    }

    return showFieldMessage(phone, "Phone number looks valid.", true);
  }

  /* From Assignment 3 */

  function isAgeOfMajority(birthYear, birthMonth, birthDay) {
    if (
      !Number.isInteger(birthYear)
      || birthYear < 1920
      || birthYear > 2010
      || !Number.isInteger(birthMonth)
      || birthMonth < 1
      || birthMonth > 12
      || !Number.isInteger(birthDay)
      || birthDay < 1
      || birthDay > 31
    ) {
      return false;
    }

    const birthDateValue = new Date(birthYear, birthMonth - 1, birthDay);
    if (
      birthDateValue.getFullYear() !== birthYear
      || birthDateValue.getMonth() !== birthMonth - 1
      || birthDateValue.getDate() !== birthDay
    ) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eighteenthBirthday = new Date(birthYear + 18, birthMonth - 1, birthDay);
    eighteenthBirthday.setHours(0, 0, 0, 0);

    return today >= eighteenthBirthday;
  }

  function validateBirthDate() {
    const value = String(birthDate.val() ?? "");

    if (!value) {
      return showFieldMessage(birthDate, "Date of birth is required.", false);
    }

    const parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return showFieldMessage(birthDate, "Enter a valid date of birth.", false);
    }

    const [year, month, day] = parts;
    const selectedDate = new Date(year, month - 1, day);
    if (
      selectedDate.getFullYear() !== year
      || selectedDate.getMonth() !== month - 1
      || selectedDate.getDate() !== day
    ) {
      return showFieldMessage(birthDate, "Enter a valid calendar date.", false);
    }

    const normalizedToday = new Date();
    normalizedToday.setHours(0, 0, 0, 0);
    if (selectedDate > normalizedToday) {
      return showFieldMessage(birthDate, "Date of birth cannot be in the future.", false);
    }
    if (!isAgeOfMajority(year, month, day)) {
      return showFieldMessage(birthDate, "You must be at least 18 years old.", false);
    }

    return showFieldMessage(birthDate, "Date of birth is valid and confirms you are at least 18.", true);
  }

  function validateComments() {
    const value = String(comments.val() ?? "").trim();

    if (value.length < 3) {
      return showFieldMessage(comments, "Comments are required and must contain at least 3 characters.", false);
    }

    return showFieldMessage(comments, "Comments look good.", true);
  }

  function validateConsent() {
    if (!consent.is(":checked")) {
      return showFieldMessage(consent, "You must agree to the Terms & Conditions.", false);
    }

    return showFieldMessage(consent, "Consent recorded.", true);
  }

  function clearValidationMessages() {
    $(".field-message")
      .hide()
      .text("")
      .removeClass("text-danger text-success");
    form.find(".is-valid, .is-invalid")
      .removeClass("is-valid is-invalid")
      .removeAttr("aria-invalid");
  }

  name.on("input blur", validateName);
  email.on("input blur", function () {
    validateEmail();
    if (String(confirmEmail.val() ?? "").trim()) {
      validateConfirmEmail();
    }
  });
  confirmEmail.on("input blur", validateConfirmEmail);
  phone.on("input blur", validatePhone);
  birthDate.on("change blur", validateBirthDate);
  comments.on("input blur", validateComments);
  consent.on("change", validateConsent);

  form.on("submit", function (event) {
    event.preventDefault();

    const nameValid = validateName();
    const emailValid = validateEmail();
    const confirmEmailValid = validateConfirmEmail();
    const phoneValid = validatePhone();
    const birthDateValid = validateBirthDate();
    const commentsValid = validateComments();
    const consentValid = validateConsent();

    if (
      nameValid
      && emailValid
      && confirmEmailValid
      && phoneValid
      && birthDateValid
      && commentsValid
      && consentValid
    ) {
      form[0].reset();
      clearValidationMessages();
      formMessage
        .text("Your information passed validation. This demo form is not connected to a server, so your message was not sent.")
        .removeClass("text-danger")
        .addClass("text-success");
    } else {
      formMessage
        .text("Please correct the highlighted fields before submitting.")
        .removeClass("text-success")
        .addClass("text-danger");
    }
  });

  $("#clearContactForm").on("click", function () {
    form[0].reset();
    clearValidationMessages();
    formMessage.text("").removeClass("text-danger text-success");
  });
});
