<template>
    <div class="dashboard-container">
        <el-row :gutter="20" class="charts-row">
             <el-col :xs="24" :sm="12" :md="8" v-for="(item, index) in dashboardTags" :key="index">
                <el-card class="dashboard-tag" shadow="hover">
                    <div class="dashboard-circle" :style="{
                        background: `linear-gradient(135deg, ${item.color[0]}40, ${item.color[1]}40 100%)`,
                    }"></div>
                    <div class="dashboard-icon-container" :style="{
                        background: `linear-gradient(135deg, ${item.color[0]}, ${item.color[1]} 100%)`,
                    }">
                        <div class="dashboard-icon">
                            <component :is="item.icon" color="white" />
                        </div>
                    </div>
                    <div class="dashboard-details">
                        <div class="dashboard-details-data">
                            <div class="dashboard-details-number">
                                {{ item.number }}
                            </div>
                            <div class="dashboard-details-unit">
                                {{ item.titleUnit }}
                            </div>
                        </div>
                        <div class="dashboard-details-title">
                            {{ item.title }}
                        </div>
                        <div class="dashboard-details-tip">
                            {{ item.tipText }}：{{ item.tipNumber }}
                        </div>
                    </div>
                </el-card>
             </el-col>
        </el-row>

        <el-row :gutter="20" class="charts-row">
            <el-col :xs="24" :lg="12">
                <el-card class="chart-card" shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span class="card-title">订单状态分布</span>
                            <el-button link @click="getOrderChart">
                                <el-icon><Refresh /></el-icon>
                            </el-button>
                        </div>
                    </template>
                    <div class="chart-container">
                        <v-chart :option="orderStatusOption" :loading="orderStatusLoading" autoresize />
                    </div>
                </el-card>
            </el-col>

            <el-col :xs="24" :lg="12">
                <el-card class="chart-card" shadow="hover">
                    <template #header>
                        <div class="card-header">
                            <span class="card-title">消费统计</span>
                            <el-select v-model="spendPeriod" size="small" style="width: 100px">
                                <el-option label="7天" value="7d" />
                                <el-option label="30天" value="30d" />
                                <el-option label="90天" value="90d" />
                            </el-select>
                        </div>
                    </template>
                    <div class="chart-container">
                        <v-chart :option="spendOption" :loading="spendLoading" />
                    </div>
                </el-card>
            </el-col>
        </el-row>        
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, markRaw } from 'vue';
import {
    Watch,
    ShoppingCart,
    DocumentChecked,
    Refresh
} from '@element-plus/icons-vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart } from 'echarts/charts'
import {
    TitleComponent,
    TooltipComponent,
    LegendComponent,
    GridComponent,
    DataZoomComponent,
} from 'echarts/components'
import { ElMessage } from 'element-plus';
import api from '../utils/api';

use([
    CanvasRenderer,
    PieChart,
    LineChart,
    TitleComponent,
    TooltipComponent,
    LegendComponent,
    GridComponent,
    DataZoomComponent,
])

const dashboardTags = ref([{
    title: '已成为用户',
    number: 0,
    titleUnit: '天',
    tipText: '首次登录时间',
    tipNumber: 0,
    icon: markRaw(Watch),
    color: ['#4facfe', '#00f2fe']
}, {
    title: '余额',
    number: 0,
    titleUnit: '',
    tipText: '今日花销',
    tipNumber: 0,
    icon: markRaw(ShoppingCart),
    color: ['#a166ea', '#999fdd']
}, {
    title: '总订单数',
    number: 0,
    titleUnit: '笔',
    tipText: '已完成订单',
    tipNumber: 0,
    icon: markRaw(DocumentChecked),
    color: ['#fa709a', '#fee140']
}])

const getFormattedDate = (daysAgo) => {
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

const spendPeriod = ref('7d')
const spendLoading = ref(false)
const spendData = ref({
    dates: [],
    amounts: [],
    orderCounts: []
})

const orderStatusLoading = ref(false)
const orderStatusData = ref([
    { value: 0, name: '待发货', itemStyle: { color: '#409eff' } },
    { value: 0, name: '待收货', itemStyle: { color: '#67c23a' } },
    { value: 0, name: '已完成', itemStyle: { color: '#909399' } },
    { value: 0, name: '已取消', itemStyle: { color: '#f56c6c' } }
])

const spendOption = computed(() => ({
    title: {
        show: false
    },
    tooltip: {
        trigger: 'axis',
        axisPointer: {
            type: 'cross',
            crossStyle: {
                color: '#999'
            }
        },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#e4e7ed',
        borderWidth: 1,
        borderRadius: 8,
        padding: [8, 12],
        formatter: function(params) {
            let result = params[0].axisValue + '<br/>'
            params.forEach(param => {
                if (param.seriesName === '消费金额') {
                    result += `${param.marker} ${param.seriesName}: ¥${param.value}<br/>`
                } else {
                    result += `${param.marker} ${param.seriesName}: ${param.value}笔<br/>`
                }
            })
            return result
        }
    },
    legend: {
        data: ['消费金额', '订单数量'],
        orient: 'horizontal',
        left: 'center',
        top: 0,
        itemWidth: 12,
        itemHeight: 8,
        textStyle: {
            color: '#606266',
            fontSize: 12
        }
    },
    grid: {
        left: '8%',
        right: '8%',
        bottom: '10%',
        top: '15%',
        containLabel: false
    },
    xAxis: {
        type: 'category',
        data: spendData.value.dates,
        axisLine: {
            lineStyle: {
                color: '#dcdfe6'
            }
        },
        axisTick: {
            alignWithLabel: true
        },
        axisLabel: {
            color: '#909399',
            fontSize: 11,
            rotate: 0,
            formatter: function(value) {
                return value.slice(5)
            }
        },
        boundaryGap: false
    },
    yAxis: [
        {
            type: 'value',
            name: '金额 (元)',
            nameTextStyle: {
                color: '#909399',
                fontSize: 11
            },
            axisLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            axisLabel: {
                color: '#909399',
                fontSize: 11
            },
            splitLine: {
                lineStyle: {
                    color: '#e4e7ed',
                    type: 'dashed'
                }
            }
        },
        {
            type: 'value',
            name: '订单数 (笔)',
            nameTextStyle: {
                color: '#909399',
                fontSize: 11
            },
            axisLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            axisLabel: {
                color: '#909399',
                fontSize: 11
            },
            splitLine: {
                show: false
            }
        }
    ],
    series: [
        {
            name: '消费金额',
            type: 'line',
            yAxisIndex: 0,
            data: spendData.value.amounts,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
                width: 3,
                color: '#ff5000',
                shadowColor: 'rgba(255, 80, 0, 0.3)',
                shadowBlur: 10,
                shadowOffsetY: 4
            },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(255, 80, 0, 0.3)' },
                        { offset: 1, color: 'rgba(255, 80, 0, 0.05)' }
                    ]
                }
            },
            itemStyle: {
                color: '#ff5000',
                borderColor: '#fff',
                borderWidth: 2
            },
            label: {
                show: true,
                position: 'top',
                color: '#ff5000',
                fontSize: 10,
                fontWeight: 'bold',
                formatter: '¥{c}',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                padding: [2, 6],
                borderRadius: 10,
                borderColor: '#ff5000',
                borderWidth: 1
            },
            animation: true,
            animationDuration: 1500,
            animationEasing: 'cubicOut'
        },
        {
            name: '订单数量',
            type: 'line',
            yAxisIndex: 1,
            data: spendData.value.orderCounts,
            smooth: true,
            symbol: 'diamond',
            symbolSize: 8,
            lineStyle: {
                width: 2,
                color: '#409eff',
                type: 'dashed'
            },
            itemStyle: {
                color: '#409eff',
                borderColor: '#fff',
                borderWidth: 2
            },
            label: {
                show: true,
                position: 'bottom',
                color: '#409eff',
                fontSize: 10,
                fontWeight: 'bold',
                formatter: '{c}笔',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                padding: [2, 6],
                borderRadius: 10,
                borderColor: '#409eff',
                borderWidth: 1
            },
            animation: true,
            animationDuration: 1500,
            animationEasing: 'cubicOut'
        }
    ],
    dataZoom: [
        {
            type: 'inside',
            start: 0,
            end: 100
        },
        {
            show: true,
            type: 'slider',
            start: 0,
            end: 100,
            height: 20,
            bottom: 0,
            borderColor: '#e4e7ed',
            fillerColor: 'rgba(64, 158, 255, 0.1)',
            handleStyle: {
                color: '#409eff'
            },
            labelFormatter: function(value) {
                const date = new Date(value)
                return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
            }
        }
    ]
}))

const getSpendData = async () => {
    spendLoading.value = true
    try {
        const response = await api.dashboard.getSpendData({
            period: spendPeriod.value
        })
        if(response.data.success) {
            spendData.value = response.data.data || {
                dates: [],
                amounts: [],
                orderCounts: [],
            }
            for(let i = 0; i < spendData.value.dates.length; i++) {
                spendData.value.dates[i] = getFormattedDate(spendData.value.dates[i]);
            }
        } else {
            ElMessage.error(response.data.message || '获取消费统计信息失败')
        }
    } catch (error) {
        ElMessage.error('获取消费统计信息失败')
        console.log(error)
    } finally {
        spendLoading.value = false
    }
}

const orderStatusOption = computed(() => ({
    title: {
        left: 'center'
    },
    tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
        orient: 'vertical',
        left: 'left',
        top: 'center'
    },
    series: [
        {
            name: '订单状态',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['60%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
                borderRadius: 10,
                borderColor: '#fff',
                borderWidth: 2
            },
            label: {
                show: false,
                position: 'center'
            },
            emphasis: {
                label: {
                    show: true,
                    fontSize: '14',
                    fontWeight: 'bold'
                }
            },
            labelLine: {
                show: false
            },
            data: orderStatusData.value
        }
    ]
}))

const getOrderChart = async() => {
    orderStatusLoading.value = true
    try {
        const response = await api.dashboard.getOrderData()
        if(response.data.success) {
            for(let i = 0; i < 4; i++) {
                orderStatusData.value[i].value = response.data.data[i] || 0
            }
        } else {
            ElMessage.error(response.data.message || '获取订单状态分布信息失败')
        }
    } catch(error) {
        ElMessage.error('获取订单状态分布信息失败')
        console.log(error)
    } finally {
        orderStatusLoading.value = false
    }
}

const getDashboardTagData = async() => {
    try {
        const response = await api.dashboard.getDashboardTagsData()
        if(response.data.success) {
            for(let i = 0; i < 3; i++) {
                dashboardTags.value[i].number = response.data.data[i].number || 0
                dashboardTags.value[i].tipNumber = response.data.data[i].tipNumber || 0
            }
        } else {
            ElMessage.error(response.data.message || '获取标签数据失败')
        }
    } catch(error) {
        ElMessage.error('获取标签数据失败')
        console.log(error)
    }
}

watch(spendPeriod, () => {
    getSpendData()
})

onMounted(() => {
    getDashboardTagData()
    getSpendData()
    getOrderChart()
})
</script>

<style scoped>
.dashboard-container {
    display: flex;
    flex-direction: column;
    padding: 0 20px;
}

.dashboard-tag {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    margin: auto;
    background-color: white;
    box-shadow: 0 4px 20px #00000014;
    padding: 0 20px;
    border-radius: 15px;
    cursor: pointer;
    transition: all 0.3s ease;
    overflow: hidden;
}

.dashboard-tag :deep(.el-card__body) {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    gap: 15px;
}

.dashboard-tag:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.dashboard-circle {
    position: absolute;
    transform: translate(30%, -30%);
    top: 0;
    right: 0;
    width: 100px;
    height: 100px;
    border-radius: 50%;
}

.dashboard-icon-container {
    width: 50px;
    height: 50px;
    display: flex;
    justify-content: center;
    border-radius: 10px;
}

.dashboard-icon {
    margin: auto;
    width: 50%;
    height: 50%;
}

.dashboard-details {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.dashboard-details-data {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 5px;
}

.dashboard-details-number {
    font-size: 32px;
    font-weight: 700;
    color: #2c3e50
}

.dashboard-details-unit {
    font-size: 20px;
    font-weight: 400;
    color: #2c3e50
}

.dashboard-details-title {
    font-size: 15px;
    color: #7f8c8d;
    font-weight: 500;
}

.dashboard-details-tip {
    background-color: #b9ffd68f;
    color: #27ae60;
    font-size: 12px;
    border-radius: 10px;
    font-weight: 400;
    height: 25px;
    line-height: 25px;
    margin-top: 10px;
    padding: 0 5px;
    font-weight: bold;
}

.charts-row {
    margin-top: 50px;
}

.chart-card {
    height: 400px;
    border-radius: 20px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 25px;
}

.card-title {
    font-size: 16px;
    font-weight: 600;
    color: #2c3e50;
}

.chart-container {
    height: 100%;
    width: 100%;
}
</style>