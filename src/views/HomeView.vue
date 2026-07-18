<template>
  <div class="container">
    <div class="page-header">
      <h1>Welcome to MindCare</h1>
      <p>A mental health charity connecting people with support, resources, and community.</p>
    </div>

    <div class="card-grid">
      <div class="card">
        <h3>&#128218; Self-Help Resources</h3>
        <p>Browse guided exercises, CBT worksheets, and mindfulness audio.</p>
        <RouterLink to="/resources" class="btn" style="margin-top:10px; display:inline-block;">Browse</RouterLink>
      </div>
      <div class="card">
        <h3>&#128101; Community Support</h3>
        <p>Connect with peers, supporters, and mental health professionals.</p>
        <RouterLink to="/register" class="btn" style="margin-top:10px; display:inline-block;">Join Us</RouterLink>
      </div>
      <div class="card">
        <h3>&#128737; Crisis Help</h3>
        <p>If you are in immediate danger, call 000. For emotional support, call Lifeline on 13 11 14.</p>
      </div>
    </div>
  </div>
</template>
