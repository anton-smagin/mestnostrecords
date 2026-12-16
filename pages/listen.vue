<template>
  <div class="listen">
    <nav class="listen-tabs">
      <NuxtLink to="/listen">Миксы</NuxtLink>
      <NuxtLink to="/listen/radio">Радио</NuxtLink>
    </nav>
    <NuxtPage />
  </div>
</template>

<style scoped>
.listen {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1rem 1.5rem 4rem;
  color: #f5fafa;
}

.listen-tabs {
  display: flex;
  justify-content: center;
  gap: 3rem;
  margin-bottom: 3rem;
  font-family: NotoSans, sans-serif;
}

.listen-tabs a {
  padding-bottom: 0.4rem;
  border-bottom: 1px solid transparent;
  color: inherit;
  text-decoration: none;
}

.listen-tabs a:hover {
  color: #91a79d;
}

.listen-tabs a.router-link-exact-active {
  border-color: #91a79d;
  color: #91a79d;
}

@media (max-width: 768px) {
  .listen {
    padding: 0 1rem 3rem;
  }

  .listen-tabs {
    gap: 2rem;
    margin-bottom: 2rem;
    letter-spacing: 0.15em;
  }
}
</style>
