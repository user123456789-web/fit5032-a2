<template>
  <div class="container">
    <div class="page-header">
      <h1>Professional Portal</h1>
      <p>This page is only accessible to Health Professional accounts.</p>
    </div>
    <div class="card-grid">
      <div class="card">
        <h3>Clinical Resources</h3>
        <p>Access evidence-based clinical guidelines and assessment tools.</p>
        <RouterLink to="/resources" class="btn" style="margin-top:10px; display:inline-block;">Browse</RouterLink>
      </div>
      <div class="card">
        <h3>Resource Ratings</h3>
        <p>See how clients are rating and reviewing self-help materials.</p>
        <RouterLink to="/resources" class="btn" style="margin-top:10px; display:inline-block;">View</RouterLink>
      </div>
      <div class="card">
        <h3>Referral Information</h3>
        <p>Find local mental health services to refer clients to.</p>
        <button class="btn btn-outline" style="margin-top:10px;">Coming soon</button>
      </div>
    </div>
  </div>
</template>
