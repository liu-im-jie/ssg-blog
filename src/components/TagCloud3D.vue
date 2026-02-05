<template>
  <div class="tag-cloud-container">
    <div
      ref="tagCloudRef"
      class="tag-cloud-sphere"
      @mouseenter="stopRotation"
      @mouseleave="startRotation"
    >
      <span
        v-for="(tag, index) in tagsWithCount"
        :key="tag.name"
        class="tag-item"
        :class="{ 'active': selectedTag === tag.name }"
        :style="getTagItemStyle(tag, index)"
        @click="selectTag(tag.name)"
      >
        {{ tag.name }} <span class="tag-count">({{ tag.count }})</span>
      </span>
      <span
        class="tag-item all-tag"
        :class="{ 'active-all': selectedTag === '' }"
        :style="getAllTagStyle()"
        @click="selectTag('')"
      >
        全部
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
  tags: {
    type: Array,
    required: true
  },
  modelValue: {
    type: String,
    default: ''
  },
  articlesData: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue', 'select-tag']);
const selectedTag = ref(props.modelValue);
const tagCloudRef = ref(null);

// 配置参数
const RADIUS = 120; // 椭圆半径
const MAX_FONT_SIZE = 20;
const MIN_FONT_SIZE = 12;

// 使用ref创建响应式旋转角度
const rotateX = ref(Math.PI/6); // 初始X轴倾斜角度
const rotateY = ref(0); // 初始Y轴旋转角度
const rotationSpeedY = 0.01; // Y轴旋转速度
let isAnimating = ref(true);
let animationFrameId = null;

// 生成一组预定义的渐变色 - 增强渐变对比度
const gradients = [
  'linear-gradient(45deg, #FF6B6B, #FFA726)', // 红橙
  'linear-gradient(45deg, #00BCD4, #3F51B5)', // 青蓝
  'linear-gradient(45deg, #2196F3, #673AB7)', // 蓝紫
  'linear-gradient(45deg, #FF9800, #F44336)', // 橙红
  'linear-gradient(45deg, #9C27B0, #3F51B5)', // 紫蓝
  'linear-gradient(45deg, #4CAF50, #8BC34A)', // 深绿浅绿
  'linear-gradient(45deg, #E91E63, #9C27B0)', // 粉紫
  'linear-gradient(45deg, #3F51B5, #00BCD4)', // 蓝青
  'linear-gradient(45deg, #009688, #4CAF50)', // 青绿
  'linear-gradient(45deg, #FFC107, #FF5722)'  // 黄橙
];

// 根据索引获取渐变色
const getGradientByIndex = (index) => {
  return gradients[index % gradients.length];
};

// 监听传入的modelValue变化
watch(() => props.modelValue, (newVal) => {
  selectedTag.value = newVal;
});

// 计算每个标签的文章数量
const tagsWithCount = computed(() => {
  if (!props.articlesData || !props.tags) return [];

  const tagCounts = {};

  // 计算每个标签在所有文章中出现的次数
  props.articlesData.forEach(article => {
    if (article.tags && Array.isArray(article.tags)) {
      article.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    }
  });

  // 将标签和计数组合成数组，确保存在
  return props.tags.map(tag => ({
    name: tag,
    count: tagCounts[tag] || 0
  }));
});

// 获取最大标签使用次数
const maxCount = computed(() => {
  if (tagsWithCount.value.length === 0) return 1;
  return Math.max(...tagsWithCount.value.map(tag => tag.count), 1);
});

// 根据使用次数计算标签的大小
const getFontSize = (count) => {
  if (maxCount.value === 1) return (MIN_FONT_SIZE + MAX_FONT_SIZE) / 2;

  const size = MIN_FONT_SIZE + ((count / maxCount.value) * (MAX_FONT_SIZE - MIN_FONT_SIZE));
  return Math.max(size, MIN_FONT_SIZE);
};

// 将球坐标转换为笛卡尔坐标
const getPosition = (theta, phi, radius) => {
  return {
    x: radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.sin(phi) * Math.sin(theta),
    z: radius * Math.cos(phi)
  };
};

// 对所有点进行均匀分布的黄金螺旋算法
const distributePoints = (count) => {
  const points = [];
  const phi = Math.PI * (3 - Math.sqrt(5)); // 黄金角

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // y从1到-1
    const radius = Math.sqrt(1 - y * y); // 半径在单位球上

    const theta = phi * i; // 黄金角旋转

    points.push({
      theta,
      phi: Math.acos(y),
      radius: RADIUS
    });
  }

  return points;
};

// 计算每个标签的样式
const getTagItemStyle = (tag, index) => {
  const total = tagsWithCount.value.length;
  if (total === 0) return { display: 'none' };

  // 获取均匀分布的点
  const points = distributePoints(total);
  const point = points[index % points.length];

  // 应用当前旋转
  let { x, y, z } = getPosition(point.theta, point.phi, point.radius);

  // 应用X轴旋转
  const tempY = y * Math.cos(rotateX.value) - z * Math.sin(rotateX.value);
  const tempZ = y * Math.sin(rotateX.value) + z * Math.cos(rotateX.value);
  y = tempY;
  z = tempZ;

  // 应用Y轴旋转
  const tempX = x * Math.cos(rotateY.value) + z * Math.sin(rotateY.value);
  const tempZ2 = -x * Math.sin(rotateY.value) + z * Math.cos(rotateY.value);
  x = tempX;
  z = tempZ2;

  // 计算缩放和透明度（根据z轴位置）
  const scale = (400 + z) / 500; // 归一化，使缩放范围合理
  const opacity = 0.7 * scale + 0.3; // 最小透明度为0.3
  const fontSize = getFontSize(tag.count) * scale;

  // 计算z-index，确保前面的标签在上层
  const zIndex = Math.floor((z + RADIUS) * 10);

  // 获取渐变色
  const gradient = getGradientByIndex(index);

  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    willChange: 'transform', // 提高渲染性能
    transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px)`,
    fontSize: `${fontSize}px`,
    opacity,
    zIndex,
    background: 'transparent', // 透明背景
    backgroundImage: gradient,
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textFillColor: 'transparent',
    fontWeight: 600, // 加粗以便更清晰地显示渐变
    pointerEvents: scale < 0.6 ? 'none' : 'auto', // 只有前面的标签可以点击
    // 使用filter让背面的标签更模糊
    filter: `blur(${Math.max(0, (1 - scale) * 2)}px)`,
    // 防止标签缩小到看不见
    display: scale < 0.2 ? 'none' : 'inline-block',
    textShadow: '0 1px 2px rgba(0,0,0,0.15)' // 增强文字阴影提高可读性
  };
};

// 全部标签的样式 - 固定在中心位置
const getAllTagStyle = () => {
  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: `${MAX_FONT_SIZE + 2}px`, // 稍微大一点
    fontWeight: 'bold',
    zIndex: 1000,
    opacity: 1,
    color: 'rgb(6, 37, 100)',
    background: 'transparent',
    textShadow: '0 2px 5px rgba(0,0,0,0.2)', // 添加文字阴影增强可见度
    padding: '6px 16px',
    pointerEvents: 'auto' // 确保可以点击
  };
};

// 选择标签
const selectTag = (tag) => {
  selectedTag.value = tag;
  emit('update:modelValue', tag);
  emit('select-tag', tag);
};

// 处理动画的核心函数
const runAnimation = () => {
  if (isAnimating.value) {
    // 更新Y轴旋转角度
    rotateY.value += rotationSpeedY;

    // 使用setTimeout代替requestAnimationFrame，以便在SSG环境也能工作
    animationFrameId = setTimeout(() => {
      runAnimation();
    }, 30); // 约33fps的帧率
  }
};

// 停止旋转
const stopRotation = () => {
  isAnimating.value = false;
  if (animationFrameId) {
    clearTimeout(animationFrameId);
    animationFrameId = null;
  }
};

// 开始旋转
const startRotation = () => {
  if (!isAnimating.value) {
    isAnimating.value = true;
    runAnimation();
  }
};

// 组件挂载时开始动画
onMounted(() => {
  // 组件挂载后立即开始动画
  isAnimating.value = true;
  runAnimation();

  // 添加window对象上的resize事件监听，以便在窗口大小变化时重新计算标签位置
  window.addEventListener('resize', () => {
    // 强制重新计算布局
    rotateX.value = Math.PI/6;
    rotateY.value += 0.01;
  });
});

// 组件卸载时停止动画
onBeforeUnmount(() => {
  stopRotation();
  window.removeEventListener('resize', () => {});
});
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables.scss" as variables;

.tag-cloud-container {
  width: 100%;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;

  .tag-cloud-title {
    font-weight: bold;
    margin-bottom: 10px;
    font-size: 1rem;
    color: variables.$color;
    align-self: flex-start;
  }

  .tag-cloud-sphere {
    position: relative;
    width: 300px;
    height: 300px;
    margin: 0 auto;
    perspective: 500px;
    transform-style: preserve-3d;

    .tag-item {
      position: absolute;
      display: inline-block;
      border-radius: 16px;
      cursor: pointer;
      white-space: nowrap;
      transform-style: preserve-3d;
      padding: 4px 12px;

      .tag-count {
        opacity: 0.95; // 提高数字的不透明度，确保渐变色效果更明显
        font-size: 0.9em; // 稍微增大计数的字体大小
        font-weight: inherit; // 继承父元素的字重
      }

      &:hover {
        filter: brightness(1.3) contrast(1.1) !important; // 增强悬停效果
        z-index: 9999 !important;
      }

      &.active {
        filter: brightness(1.4) contrast(1.2) !important; // 增强激活效果
        z-index: 9999 !important;
        text-shadow: 0 2px 4px rgba(0,0,0,0.2) !important; // 增强文字阴影

        .tag-count {
          opacity: 1;
        }
      }

      &.all-tag {
        border: none; /* 移除边框 */
        background: transparent; /* 确保背景色透明 */
        font-weight: bold;

        &:hover {
          transform: translate(-50%, -50%) scale(1.1);
          background: rgba(255, 255, 255, 0.15);
        }

        &.active-all {
          text-shadow: 0 2px 5px rgba(0,0,0,0.3) !important; /* 增强活跃状态的文字阴影 */
        }
      }
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .tag-cloud-container {
    .tag-cloud-sphere {
      width: 280px;
      height: 280px;
    }
  }
}
</style>
