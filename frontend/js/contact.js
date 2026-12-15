const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = 'Sending...';
    formStatus.style.color = '#d9e99a';

    const payload = {
        name: contactForm.name.value.trim(),
        email: contactForm.email.value.trim(),
        phone: contactForm.phone.value.trim(),
        message: contactForm.message.value.trim()
    };

    try {
        const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Failed to send message');
        }

        formStatus.textContent = 'Thank you! Your message has been sent.';
        formStatus.style.color = '#b5f34b';
        contactForm.reset();
    } catch (error) {
        formStatus.textContent = error.message;
        formStatus.style.color = '#ffb3b3';
    }
});
