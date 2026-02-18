<template>
    <div class="order-container">
        <div class="header">
            <div class="bar">
                <div class="bar-item" :class="{'active': currentBarIndex === index}" v-for="(item, index) in barItems" :key="index" @click="currentBarIndex = index; getOrders()">
                    {{ item.name }}
                </div>
            </div>

            <Search v-model="search" @search="getOrders" @change="getOrders" />
        </div>

        <div class="orders">
            <div class="order" v-for="item in orderList" :key="item.id">
                <div class="order-top">
                    <div class="order-time">{{ (new Date(item.create_time)).toLocaleString() }}</div>
                    <div class="order-status">{{ barItems.find(barItem => barItem.status === item.status).name }}</div>
                </div>

                <div class="order-bottom">
                    <div v-for="orderItem in item.items" :key="orderItem.id" class="order-item">
                        <img :src="getImageUrl(orderItem.productDetails?.main_image)" alt="" class="product-image">
                        <div class="product-name">{{ orderItem.productDetails?.name }}</div>
                        <div class="product-price">{{ orderItem.quality * Number(orderItem.specDetails?.price) }}</div>
                        <div class="order-status" style="margin: auto;">{{ barItems.find(barItem => barItem.status === orderItem.status).name }}</div>
                        <div class="buttons">
                            <div v-if="orderItem.status === 'pending'" class="button" @click="changeOrderStatus(orderItem.id, 'canceled')">取消发货</div>
                            <div v-if="orderItem.status === 'delivering'" class="button" @click="changeOrderStatus(orderItem.id, 'received')">确认收货</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import Search from '../components/Search.vue';
import api from '../utils/api';
import { ElMessage } from 'element-plus';
import { getImageUrl } from '../utils/image';

const barItems = ref([{
    name: '所有订单',
    status: null,
}, {
    name: '待发货',
    status: 'pending',
}, {
    name: '待收货',
    status: 'delivering',
}, {
    name: '已完成',
    status: 'received',
}, {
    name: '已取消',
    status: 'canceled',
}])
const currentBarIndex = ref(0)

const search = ref('')

const orderList = ref([])

const getOrders = async(status) => {
    try {
        const response = await api.order.getOrders({
            userId: JSON.parse(localStorage.getItem('user')).id,
            search: search.value,
            status: barItems.value[currentBarIndex.value].status,
        })

        if(response.data.success) {
            orderList.value = response.data.data
        } else {
            ElMessage.error(response.data.message || '获取订单列表失败')
        }
    } catch(error) {
        ElMessage.error('获取订单列表失败')
        console.log(error)
    }
}

const changeOrderStatus = async(id, status) => {
    try {
        const response = await api.order.changeOrderStatus(id, {
            status,
        })
        if(response.data.success) {
            ElMessage.success('更改成功')
        } else {
            ElMessage.error('更改失败')
        }
    } catch(error) {
        ElMessage.error('更改失败')
        console.log(error)
    } finally {
        search.value = ''
        currentBarIndex.value = 0
        getOrders()
    }
}

onMounted(() => {
    getOrders()
})
</script>

<style scoped>
.order-container {
    display: flex;
    flex-direction: column;
    padding: 20px;
}

.header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}

.bar {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 20px;
}

.bar-item {
    font-size: 16px;
    color: #1f1f1f;
    cursor: pointer;
}

.bar-item.active {
    color: #ff5000;
    font-weight: 600;
    border-bottom: 2px solid #ff5000;
}

.orders,
.order  {
    display: flex;
    flex-direction: column;
}

.orders {
    margin-top: 20px;
    gap: 20px;
}

.order-top {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    background-color: rgba(0, 0, 0, .08);
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    height: 40px;
    padding-left: 12px;
    padding-right: 12px;
}

.order-time {
    color: #1f1f1f;
    font-size: 14px;
    font-weight: 500;
    font-family: system-ui;
}

.order-status {
    font-size: 14px;
    font-weight: 500;
    color: #ff5000;
    font-family: system-ui;
}

.order-bottom {
    display: flex;
    flex-direction: column;
}

.order-item {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    align-items: center;
    margin-top: 20px;
}

.product-image {
    width: 100px;
    height: 100px;
    border-radius: 10px;
}

.product-name {
    color: #1f1f1f;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
    margin: auto;
}

.product-price {
    color: rgb(31, 31, 31);
    font-family: AlibabaSans102v1TaoBao-Bold;
    font-size: 14px;
    font-weight: 600;
    margin: auto;
}

.buttons {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.button {
    background-color: #ff5000;
    color: #fff;
    border-radius: 8px;
    font-size: 14px;
    height: 32px;
    line-height: 32px;
    padding-left: 12px;
    padding-right: 12px;
    cursor: pointer;
}
</style>