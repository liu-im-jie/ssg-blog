<template>
  <div class="author-profile">
    <div class="author-header">
      <div v-if="author.avatar" class="author-avatar">
        <img :src="author.avatar" :alt="author.name" />
      </div>
      <div class="author-info">
        <h3 class="author-name">{{ author.name }}</h3>
        <p v-if="author.title" class="author-title">{{ author.title }}</p>
      </div>
    </div>

    <div v-if="author.bio" class="author-bio">
      {{ author.bio }}
    </div>

    <div v-if="hasSocial" class="author-social">
      <!-- GitHub链接 -->
      <a v-if="author.social?.github" :href="authorGithubUrl" target="_blank" rel="noopener" class="social-link github">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
        </svg>
      </a>

      <!-- Twitter链接 -->
      <a v-if="author.social?.twitter" :href="authorTwitterUrl" target="_blank" rel="noopener" class="social-link twitter">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
        </svg>
      </a>

      <!-- LinkedIn链接 -->
      <a v-if="author.social?.linkedin" :href="authorLinkedinUrl" target="_blank" rel="noopener" class="social-link linkedin">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
          <rect x="2" y="9" width="4" height="12"></rect>
          <circle cx="4" cy="4" r="2"></circle>
        </svg>
      </a>

      <!-- 个人网站链接 -->
      <a v-if="author.social?.website" :href="author.social.website" target="_blank" rel="noopener" class="social-link website">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="2" y1="12" x2="22" y2="12"></line>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
        </svg>
      </a>
    </div>

    <div v-if="articlesCount > 0" class="author-stats">
      <div class="stat-item">
        <span class="stat-label">文章数：</span>
        <span class="stat-value">{{ articlesCount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  author: {
    type: Object,
    required: true
  },
  articlesCount: {
    type: Number,
    default: 0
  }
});

// 是否有社交媒体链接
const hasSocial = computed(() => {
  return props.author.social &&
    (props.author.social.github ||
     props.author.social.twitter ||
     props.author.social.linkedin ||
     props.author.social.website);
});

// 构建GitHub链接URL
const authorGithubUrl = computed(() => {
  const username = props.author.social?.github;
  return username ? `https://github.com/${username}` : '#';
});

// 构建Twitter链接URL
const authorTwitterUrl = computed(() => {
  const username = props.author.social?.twitter;
  return username ? `https://twitter.com/${username}` : '#';
});

// 构建LinkedIn链接URL
const authorLinkedinUrl = computed(() => {
  const username = props.author.social?.linkedin;
  return username ? `https://linkedin.com/in/${username}` : '#';
});
</script>

<style lang="scss" scoped>
.author-profile {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.author-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.author-avatar {
  width: 64px;
  height: 64px;
  margin-right: 1rem;
  overflow: hidden;
  border-radius: 50%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.author-info {
  flex: 1;
}

.author-name {
  margin: 0 0 0.25rem 0;
  font-size: 1.2rem;
}

.author-title {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.7;
}

.author-bio {
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
  line-height: 1.6;
}

.author-social {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;

  .social-link {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-color);
    color: var(--text-color);
    transition: all 0.2s;

    &:hover {
      color: var(--link-hover-color);
      transform: translateY(-2px);
    }

    &.github:hover {
      color: #24292e;
    }

    &.twitter:hover {
      color: #1DA1F2;
    }

    &.linkedin:hover {
      color: #0A66C2;
    }
  }
}

.author-stats {
  font-size: 0.9rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  .stat-item {
    display: flex;
    align-items: center;

    .stat-label {
      margin-right: 0.25rem;
      opacity: 0.7;
    }

    .stat-value {
      font-weight: 500;
    }
  }
}
</style>
