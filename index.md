---
layout: default
home: true
---

<section class="section">
  <h2>Research interests</h2>
  <ul class="interest-list">
    <li>Representation learning in neural signals &amp; EEG</li>
    <li>Foundation models for neuroscience</li>
    <li>Brain-computer interfaces (BCIs)</li>
    <li>Self-supervised learning &amp; JEPA-style architectures</li>
    <li>World models for control</li>
    <li>Computer vision</li>
  </ul>
</section>

<hr class="divider">

<section class="section">
  <h2>Now</h2>
  <div class="now-grid">
    <div class="now-card">
      <div class="now-label">Reading</div>
      <div class="now-value"><em>The Prince</em> and <em>The Sparrow</em></div>
    </div>
    <div class="now-card">
      <div class="now-label">Working on</div>
      <div class="now-value">EEG foundation model representations</div>
    </div>
    <div class="now-card">
      <div class="now-label">Playing</div>
      <div class="now-value">Piano</div>
    </div>
    <div class="now-card">
      <div class="now-label">Watching</div>
      <div class="now-value">FC Barcelona</div>
    </div>
  </div>
</section>

<hr class="divider">

<section class="section">
  <h2>Recent writing</h2>
  <ul class="post-list">
    {% for post in site.posts limit:3 %}
    <li class="post-item">
      <a href="{{ post.url | relative_url }}">
        <div class="post-title">{{ post.title }}</div>
        <div class="post-meta">{{ post.date | date: "%B %-d, %Y" }}{% if post.read_time %} · {{ post.read_time }} min read{% endif %}</div>
        {% if post.excerpt %}<div class="post-excerpt">{{ post.excerpt | strip_html | truncate: 160 }}</div>{% endif %}
      </a>
    </li>
    {% endfor %}
  </ul>
  <p style="margin-top: 1.2rem; font-size: 0.9rem;">
    <a href="{{ '/blog' | relative_url }}">All posts</a>
  </p>
</section>
