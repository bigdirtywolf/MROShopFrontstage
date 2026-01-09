<template>
  <div>test</div>
  <el-button @click="dbGet">get</el-button>
  <el-button @click="dbAdd">add</el-button>
  <el-button @click="dbUpdate">update</el-button>
  <el-button @click="dbDelete">delete</el-button>
</template>

<script setup>
import api from '@/utils/api'
import { ElMessage } from 'element-plus'
import { onMounted } from 'vue'

const test = async () => {
  const response = await api.test.test()
  console.log(response)
}

const dbGet =  async() => {
  try {
    const response = await api.test.testdbGet()
    ElMessage.success(456)
  } catch (error) {
    ElMessage.error(123)
  }
}

const dbAdd =  async() => {
  try {
    const response = await api.test.testDbAdd()
    ElMessage.success(456)
  } catch (error) {
    ElMessage.error(123)
  }
}

const dbUpdate =  async() => {
  try {
    const response = await api.test.testdbUpdate()
    ElMessage.success(456)
  } catch (error) {
    ElMessage.error(123)
  }
}

const dbDelete =  async() => {
  try {
    const response = await api.test.testdbDelete()
    ElMessage.success(456)
  } catch (error) {
    ElMessage.error(123)
  }
}

onMounted(() => {
  test()
})
</script>