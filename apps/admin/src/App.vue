<script setup lang="ts">
import { onMounted, ref } from 'vue';

interface Overview {
  classInfo: {
    className: string;
    totalStudents: number;
    totalPointsIssued: number;
    petLevel: number;
    petStage: string;
  };
  taskTemplates: Array<{
    id: number;
    title: string;
    points: number;
    energy_cost: number;
    target_frequency: string;
  }>;
  rewardCatalog: Array<{
    id: number;
    title: string;
    cost_points: number;
    stock: number;
  }>;
  studentBoard: Array<{
    id: number;
    name: string;
    points: number;
    level: number;
    completed_today: number;
  }>;
}

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const overview = ref<Overview | null>(null);
const loading = ref(true);
const notice = ref('');

const newTask = ref({
  title: '',
  points: 5,
  energy_cost: 1,
  target_frequency: 'daily'
});

const newReward = ref({
  title: '',
  cost_points: 20,
  stock: 5
});

async function loadOverview() {
  const response = await fetch(`${apiBase}/admin/overview`);
  overview.value = await response.json();
  loading.value = false;
}

async function createTask() {
  const response = await fetch(`${apiBase}/admin/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(newTask.value)
  });

  notice.value = response.ok ? '任务模板创建成功' : '任务模板创建失败';
  newTask.value = {
    title: '',
    points: 5,
    energy_cost: 1,
    target_frequency: 'daily'
  };
  await loadOverview();
}

async function createReward() {
  const response = await fetch(`${apiBase}/admin/rewards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(newReward.value)
  });

  notice.value = response.ok ? '奖励创建成功' : '奖励创建失败';
  newReward.value = {
    title: '',
    cost_points: 20,
    stock: 5
  };
  await loadOverview();
}

async function markTaskDone(studentId: number, taskId: number) {
  const response = await fetch(`${apiBase}/admin/complete-task`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      studentId,
      taskId
    })
  });

  notice.value = response.ok ? '任务完成已记录' : '保存失败';
  await loadOverview();
}

onMounted(loadOverview);
</script>

<template>
  <main class="admin-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">教师控制台</p>
        <h1>班级宠物管理后台</h1>
      </div>
      <div class="status-chip">{{ notice || '在这里管理任务、奖励和成长进度' }}</div>
    </header>

    <section v-if="loading" class="card">正在加载管理数据...</section>

    <template v-else-if="overview">
      <section class="summary-grid">
        <article class="card">
          <span>班级</span>
          <strong>{{ overview.classInfo.className }}</strong>
        </article>
        <article class="card">
          <span>学生人数</span>
          <strong>{{ overview.classInfo.totalStudents }}</strong>
        </article>
        <article class="card">
          <span>宠物等级</span>
          <strong>Lv.{{ overview.classInfo.petLevel }}</strong>
        </article>
        <article class="card">
          <span>总积分</span>
          <strong>{{ overview.classInfo.totalPointsIssued }}</strong>
        </article>
      </section>

      <section class="layout">
        <article class="card form-card">
          <div class="section-head">
            <div>
              <p class="eyebrow">任务配置</p>
              <h2>创建任务模板</h2>
            </div>
          </div>
          <div class="form-grid">
            <label>
              <span>任务名称</span>
              <input v-model="newTask.title" placeholder="整理书包" />
            </label>
            <label>
              <span>积分</span>
              <input v-model.number="newTask.points" type="number" min="1" />
            </label>
            <label>
              <span>体力消耗</span>
              <input v-model.number="newTask.energy_cost" type="number" min="1" />
            </label>
            <label>
              <span>频率</span>
              <select v-model="newTask.target_frequency">
                <option value="daily">每日</option>
                <option value="weekly">每周</option>
              </select>
            </label>
          </div>
          <button class="primary" @click="createTask">创建任务</button>
        </article>

        <article class="card form-card">
          <div class="section-head">
            <div>
              <p class="eyebrow">奖励配置</p>
              <h2>创建奖励</h2>
            </div>
          </div>
          <div class="form-grid">
            <label>
              <span>奖励名称</span>
              <input v-model="newReward.title" placeholder="贴纸礼包" />
            </label>
            <label>
              <span>兑换积分</span>
              <input v-model.number="newReward.cost_points" type="number" min="1" />
            </label>
            <label>
              <span>库存</span>
              <input v-model.number="newReward.stock" type="number" min="1" />
            </label>
          </div>
          <button class="primary" @click="createReward">创建奖励</button>
        </article>
      </section>

      <section class="layout">
        <article class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">任务库</p>
              <h2>当前启用的任务模板</h2>
            </div>
          </div>
          <div class="list">
            <div v-for="task in overview.taskTemplates" :key="task.id" class="list-item">
              <div>
                <strong>{{ task.title }}</strong>
                <p>{{ task.target_frequency === 'daily' ? '每日任务' : '每周任务' }}</p>
              </div>
              <span>{{ task.points }} 积分</span>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">学生看板</p>
              <h2>今天是谁在帮助班级宠物</h2>
            </div>
          </div>
          <div class="student-table">
            <div v-for="student in overview.studentBoard" :key="student.id" class="student-row">
              <div>
                <strong>{{ student.name }}</strong>
                <p>Lv.{{ student.level }} · 今日完成 {{ student.completed_today }} 项</p>
              </div>
              <span>{{ student.points }} 积分</span>
            </div>
          </div>
          <div class="quick-actions">
            <button
              v-for="task in overview.taskTemplates.slice(0, 3)"
              :key="task.id"
              @click="markTaskDone(1, task.id)"
            >
              为 1 号学生记录：{{ task.title }}
            </button>
          </div>
        </article>
      </section>

      <section class="layout">
        <article class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">奖励目录</p>
              <h2>可兑换奖励</h2>
            </div>
          </div>
          <div class="list">
            <div v-for="reward in overview.rewardCatalog" :key="reward.id" class="list-item">
              <div>
                <strong>{{ reward.title }}</strong>
                <p>剩余库存 {{ reward.stock }}</p>
              </div>
              <span>{{ reward.cost_points }} 积分</span>
            </div>
          </div>
        </article>
      </section>
    </template>
  </main>
</template>
