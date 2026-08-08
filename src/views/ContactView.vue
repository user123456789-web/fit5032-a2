<template>
  <div class="container">
    <div class="page-header">
      <h1>Contact Us</h1>
      <p>Get in touch with the MindCare team. We'll respond within 2 business days.</p>
    </div>

    <div class="contact-layout">
      <div class="contact-form-box">
        <h2>Send a Message</h2>

        <div v-if="sent" class="alert-success" role="status">
          Your message has been sent! We'll get back to you soon.
        </div>
        <div v-if="sendError" class="alert-error" role="alert">{{ sendError }}</div>

        <form ref="contactForm" @submit.prevent="handleSubmit" novalidate aria-label="Contact form">
          <div class="form-group">
            <label for="c-name">Full Name <span aria-hidden="true">*</span></label>
            <input
              type="text"
              id="c-name"
              name="name"
              v-model.trim="form.name"
              placeholder="Your full name"
              autocomplete="name"
              :aria-invalid="errors.name ? 'true' : 'false'"
              aria-describedby="c-name-err"
            >
            <span class="field-error" id="c-name-err">{{ errors.name }}</span>
          </div>

          <div class="form-group">
            <label for="c-email">Email <span aria-hidden="true">*</span></label>
            <input
              type="email"
              id="c-email"
              name="from_email"
              v-model.trim="form.email"
              placeholder="your@email.com"
              autocomplete="email"
              :aria-invalid="errors.email ? 'true' : 'false'"
              aria-describedby="c-email-err"
            >
            <span class="field-error" id="c-email-err">{{ errors.email }}</span>
          </div>

          <div class="form-group">
            <label for="c-subject">Subject <span aria-hidden="true">*</span></label>
            <select id="c-subject" name="subject" v-model="form.subject" :aria-invalid="errors.subject ? 'true' : 'false'" aria-describedby="c-subject-err">
              <option value="">-- Select a topic --</option>
              <option value="general">General enquiry</option>
              <option value="support">Mental health support</option>
              <option value="volunteer">Volunteering</option>
              <option value="donation">Donation enquiry</option>
              <option value="technical">Technical issue</option>
            </select>
            <span class="field-error" id="c-subject-err">{{ errors.subject }}</span>
          </div>

          <div class="form-group">
            <label for="c-message">Message <span aria-hidden="true">*</span></label>
            <textarea
              id="c-message"
              name="message"
              v-model.trim="form.message"
              rows="5"
              placeholder="How can we help?"
              :aria-invalid="errors.message ? 'true' : 'false'"
              aria-describedby="c-message-err c-message-hint"
            ></textarea>
            <span class="field-hint" id="c-message-hint">{{ form.message.length }}/500 characters</span>
            <span class="field-error" id="c-message-err">{{ errors.message }}</span>
          </div>

          <div class="form-group">
            <label for="c-attach">Attach a file (optional)</label>
            <input type="file" id="c-attach" name="attachment" @change="handleFile" accept=".pdf,.doc,.docx,.jpg,.png,.txt" aria-describedby="c-attach-hint">
            <span class="field-hint" id="c-attach-hint">Max 5 MB. Accepted: PDF, DOC, JPG, PNG, TXT</span>
          </div>

          <button type="submit" class="btn btn-full" :disabled="submitting">
            {{ submitting ? 'Sending…' : 'Send Message' }}
          </button>
        </form>
      </div>

      <aside class="contact-info">
        <h2>Our Details</h2>
        <ul class="contact-detail-list" aria-label="Contact information">
          <li>
            <strong>Phone</strong><br>
            <a href="tel:0390001234">03 9000 1234</a>
          </li>
          <li>
            <strong>Email</strong><br>
            <a href="mailto:hello@mindcare.org.au">hello@mindcare.org.au</a>
          </li>
          <li>
            <strong>Address</strong><br>
            Level 5, 100 Collins Street<br>
            Melbourne VIC 3000
          </li>
          <li>
            <strong>Office Hours</strong><br>
            Monday – Friday, 9am – 5pm AEST
          </li>
        </ul>

        <div class="crisis-card" role="complementary" aria-label="Crisis support">
          <h3>Need immediate help?</h3>
          <p>If you're in crisis, please call <strong>Lifeline on 13 11 14</strong> (24/7) or visit your nearest emergency department.</p>
          <a href="https://www.lifeline.org.au" target="_blank" rel="noopener" class="btn btn-sm">Lifeline website</a>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import emailjs from 'emailjs-com'

const contactForm = ref(null)
const form = reactive({ name: '', email: '', subject: '', message: '', file: null })
const errors = reactive({ name: '', email: '', subject: '', message: '' })
const sent = ref(false)
const sendError = ref('')
const submitting = ref(false)

function handleFile(e) {
  const f = e.target.files[0]
  if (f && f.size > 5 * 1024 * 1024) {
    sendError.value = 'File too large. Max 5 MB for attachments.'
    e.target.value = ''
    form.file = null
    return
  }
  sendError.value = ''
  form.file = f || null
}

function validate() {
  let ok = true
  errors.name = ''
  errors.email = ''
  errors.subject = ''
  errors.message = ''

  if (!form.name) { errors.name = 'Name is required.'; ok = false }
  else if (form.name.length < 2) { errors.name = 'Name must be at least 2 characters.'; ok = false }

  if (!form.email) { errors.email = 'Email is required.'; ok = false }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { errors.email = 'Enter a valid email address.'; ok = false }

  if (!form.subject) { errors.subject = 'Please select a subject.'; ok = false }

  if (!form.message) { errors.message = 'Message is required.'; ok = false }
  else if (form.message.length < 10) { errors.message = 'Message must be at least 10 characters.'; ok = false }
  else if (form.message.length > 500) { errors.message = 'Message must not exceed 500 characters.'; ok = false }

  return ok
}

async function handleSubmit() {
  sent.value = false
  sendError.value = ''
  if (!validate()) return

  submitting.value = true
  try {
    await emailjs.sendForm(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      contactForm.value,
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    )
    sent.value = true
    Object.assign(form, { name: '', email: '', subject: '', message: '', file: null })
    contactForm.value.reset()
  } catch (err) {
    console.error('EmailJS error:', err)
    sendError.value = 'Failed to send: ' + (err?.text || err?.message || JSON.stringify(err))
  } finally {
    submitting.value = false
  }
}
</script>
