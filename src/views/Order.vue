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

        <div class="orders" v-if="orderList.length">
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
                        <div class="order-status" style="margin: auto;">{{ getOrderItemType(orderItem.status) }}</div>
                        <div class="buttons">
                            <div v-if="orderItem.status === 'pending'" class="button" @click="changeOrderStatus(orderItem.id, 'canceled')">取消发货</div>
                            <div v-if="orderItem.status === 'delivering'" class="button" @click="changeOrderStatus(orderItem.id, 'received')">确认收货</div>
                            <div class="button" @click="getOrderItemDetails(orderItem.id)">查看订单详情</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div v-else class="no-order" @click="$router.push('/product')">
            <el-icon size="150" color="#ff5000"><DocumentDelete /></el-icon>
            <div class="empty-tip">您的订单空空如也，去商城逛逛吧</div>
            <div class="link-button" @click="$router.push('/product')">去逛逛</div>
        </div>

        <el-dialog v-model="showOrderItemDialog" title="订单详情" width="350">
            <div class="order-item-container">
                <div class="order-item-detail">
                    <div class="title">商品名称：</div>
                    <div class="value">{{ orderItemDetails.productName }}</div>
                </div>
                <div class="order-item-detail">
                    <div class="title">购买数量：</div>
                    <div class="value">{{ orderItemDetails.quality }}</div>
                </div>
                <div class="order-item-detail">
                    <div class="title">商品规格：</div>
                    <div class="spec-container">
                        <div v-for="item in orderItemDetails.productSpec" :key="item.id">
                            {{ item.specificationName }}：{{ item.name }}
                        </div>
                    </div>
                </div>
                <div class="order-item-detail">
                    <div class="title">收货信息：</div>
                    <div class="value">{{ orderItemDetails.provinceName + orderItemDetails.cityName + orderItemDetails.districtName + orderItemDetails.details + '（' + orderItemDetails.receiver + '：' + orderItemDetails.phone + '）' }}</div>
                </div>
                <div class="order-item-detail">
                    <div class="title">快递公司：</div>
                    <div class="value">{{ orderItemDetails.deliver_company || '暂无快递公司' }}</div>
                </div>
                <div class="order-item-detail">
                    <div class="title">快递单号：</div>
                    <div class="value">{{ orderItemDetails.deliver_code || '暂无快递单号' }}</div>
                </div>
            </div>
        </el-dialog>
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
    name: '待完成',
    status: 'pending',
}, {
    name: '已取消',
    status: 'canceled',
}, {
    name: '已完成',
    status: 'finished',
}])

const getOrderItemType = (text) => {
    const type = {
        'pending': '待发货',
        'delivering': '已发货',
        'received': '已完成',
        'canceled': '已取消',
    }
    return type[text] || text
}
const currentBarIndex = ref(0)

const search = ref('')

const orderList = ref([])

const showOrderItemDialog = ref(false)
const orderItemDetails = ref({})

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

const getOrderItemDetails = async(id) => {
    try {
        const response = await api.order.getOrderItemDetails(id)
        if(response.data.success) {
            orderItemDetails.value = response.data.data
            showOrderItemDialog.value = true
        } else {
            ElMessage.error(response.data.message || '获取订单详情失败')
        }
    } catch(error) {
        ElMessage.error('取订单详情失败')
        console.log(error)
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
    height: calc(100vh - 40px)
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
    gap: 10px;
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

.no-order {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
}

.empty-tip {
    font-family: system-ui;
    color: #50607a;
    font-size: 12px;
    line-height: 36px;
}

.link-button {
    background: #ff5000;
    border-radius: 8px;
    color: #fff;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    height: 48px;
    line-height: 48px;
    margin-top: 12px;
    text-align: center;
    width: 180px;
}

.order-item-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
}

.order-item-detail {
    display: grid;
    grid-template-columns: 75px 1fr;
}

.spec-container {
    display: flex;
    flex-direction: column;
}
</style>