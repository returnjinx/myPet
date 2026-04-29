<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

interface Task {
  id: number;
  title: string;
  points: number;
  energy_cost: number;
  status: 'pending' | 'done';
}

interface Reward {
  id: number;
  title: string;
  cost_points: number;
  stock: number;
}

interface DashboardResponse {
  student: {
    id: number;
    name: string;
    grade: string;
    points: number;
    level: number;
    experience: number;
    pet_name: string;
    pet_stage: string;
    pet_mood: string;
  };
  dailySummary: {
    completedTasks: number;
    totalTasks: number;
    classProgress: number;
  };
  tasks: Task[];
  rewards: Reward[];
}

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const loading = ref(true);
const error = ref('');
const notice = ref('');
const data = ref<DashboardResponse | null>(null);

const completedRatio = computed(() => {
  if (!data.value) return 0;
  const { completedTasks, totalTasks } = data.value.dailySummary;
  return totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
});

async function loadDashboard() {
  try {
    loading.value = true;
    error.value = '';

    const response = await fetch(`${apiBase}/student/dashboard/1`);
    if (!response.ok) {
      throw new Error('加载首页数据失败');
    }

    data.value = await response.json();
  } catch (err) {
    error.value = err instanceof Error ? err.message : '请求失败';
  } finally {
    loading.value = false;
  }
}

async function redeemReward(rewardId: number) {
  const response = await fetch(`${apiBase}/student/redeem`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      studentId: 1,
      rewardId
    })
  });

  const result = await response.json();
  notice.value = result.message;
  await loadDashboard();
}

onMounted(loadDashboard);
</script>

<template>
  <main class="screen">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">班级宠物大冒险</p>
        <h1>和班级宠物一起开心成长</h1>
        <p class="subtitle">
          完成每日任务、收集星星积分，在班级宠物升级的同时兑换你喜欢的小奖励。
        </p>
      </div>
      <div class="pet-card">
        <div class="pet-blob">
          <span class="face">^_^</span>
        </div>
        <h2>{{ data?.student.pet_name ?? '星星伙伴' }}</h2>
        <p>{{ data?.student.pet_stage ?? '成长中' }} · 心情 {{ data?.student.pet_mood ?? '开心' }}</p>
        <div class="stats-grid">
          <div>
            <span>等级</span>
            <strong>{{ data?.student.level ?? '-' }}</strong>
          </div>
          <div>
            <span>积分</span>
            <strong>{{ data?.student.points ?? '-' }}</strong>
          </div>
          <div>
            <span>经验</span>
            <strong>{{ data?.student.experience ?? '-' }}</strong>
          </div>
          <div>
            <span>完成度</span>
            <strong>{{ completedRatio }}%</strong>
          </div>
        </div>
      </div>
    </section>

    <section v-if="loading" class="panel">正在加载今日任务...</section>
    <section v-else-if="error" class="panel error">{{ error }}</section>

    <template v-else-if="data">
      <section class="panel progress-panel">
        <div>
          <p class="section-kicker">今天</p>
          <h3>已完成 {{ data.dailySummary.completedTasks }}/{{ data.dailySummary.totalTasks }} 个任务</h3>
        </div>
        <div class="meter">
          <div class="meter-fill" :style="{ width: `${data.dailySummary.classProgress}%` }"></div>
        </div>
        <p>班级宠物成长进度已经达到 {{ data.dailySummary.classProgress }}%。</p>
        <p v-if="notice" class="notice">{{ notice }}</p>
      </section>

      <section class="content-grid">
        <article class="panel">
          <div class="panel-head">
            <div>
              <p class="section-kicker">任务</p>
              <h3>今日任务板</h3>
            </div>
            <span class="tag">老师已核对</span>
          </div>
          <div class="task-list">
            <div v-for="task in data.tasks" :key="task.id" class="task-item" :class="task.status">
              <div>
                <strong>{{ task.title }}</strong>
                <p>{{ task.points }} 积分 · 消耗体力 {{ task.energy_cost }}</p>
              </div>
              <span>{{ task.status === 'done' ? '已完成' : '待完成' }}</span>
            </div>
          </div>
        </article>

        <article class="panel">
          <div class="panel-head">
            <div>
              <p class="section-kicker">奖励</p>
              <h3>积分小铺</h3>
            </div>
            <span class="tag warm">本周推荐</span>
          </div>
          <div class="reward-list">
            <div v-for="reward in data.rewards" :key="reward.id" class="reward-item">
              <div>
                <strong>{{ reward.title }}</strong>
                <p>剩余库存 {{ reward.stock }}</p>
              </div>
              <div class="reward-actions">
                <span>{{ reward.cost_points }} 积分</span>
                <button @click="redeemReward(reward.id)">立即兑换</button>
              </div>
            </div>
          </div>
        </article>
      </section>
    </template>
  </main>
</template>
