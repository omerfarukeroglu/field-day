const contactForm = document.querySelector("#contact-form");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(contactForm)) return;
  const { name, email, message } = contactForm.elements;
  save("messages", [...load("messages", []), { name: name.value.trim(), email: email.value.trim(), message: message.value.trim() }]);
  contactForm.reset();
  document.querySelector("#contact-done").hidden = false;
});
