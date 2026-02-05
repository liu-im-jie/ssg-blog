<template>
    <div class="app container">
        <router-view></router-view>
    </div>
</template>

<script setup>
// 添加视口元标签以确保移动设备正确渲染
import { onMounted } from 'vue';

onMounted(() => {
    // 如果没有设置viewport meta标签，则添加一个
    if (!document.querySelector('meta[name="viewport"]')) {
        const meta = document.createElement('meta');
        meta.name = 'viewport';
        meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
        document.head.appendChild(meta);
    }
});
</script>

<style lang="scss">
@import './assets/scss/style.scss';

.app {
    min-height: 100vh;
    margin: auto;
}
</style>
