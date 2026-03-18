<template>
    <div class="cart-container">
        <div v-if="cart.length" class="cart">
            <div class="cart-left">
                <div class="header">
                    <div class="header-left">
                        <el-checkbox v-model="allSelected" @change="changeAllSelected">全选</el-checkbox>
                        <div class="delete-button" @click="deleteCart('multi')">删除</div>
                    </div>
                    
                    <Search v-model="search" @search="getCart" @change="getCart" />
                </div>

                <div class="cutline"></div>
                
                <el-checkbox-group v-model="checkList">
                    <div class="cart-items">
                        <div v-for="item in cart" :key="item.id" class="cart-item">
                            <div class="cart-item-left">
                                <el-checkbox :value="item.id"></el-checkbox>
                                <img :src="getImageUrl(item.productDetail?.main_image)" alt="" class="product-image">
                            </div>
                            <div class="product-name-container">
                                <div class="product-name">
                                    {{ item.productDetail?.name }}
                                </div>
                                <div class="product-spec">
                                    <div v-for="specItem in item.specDetail.specificationValue">
                                        {{ specItem.specificationName + '：' + specItem.specificationValueName }}
                                    </div>
                                </div>
                            </div>
                            <div class="product-details">
                                <div>材质：{{ item.productDetail?.material }}</div>
                                <div>认证信息：{{ item.productDetail?.certification }}</div>
                            </div>
                            <div class="price">{{ item.specDetail?.price }}</div>
                            <el-input-number v-model="item.quality" :min="item.productDetail?.min_order_quantity || 1" :max="item.specDetail?.stock || 1"></el-input-number>
                            <div class="delete-button" style="margin-left: auto;" @click="deleteCart('single', item.id)">删除</div>
                        </div>
                    </div>
                </el-checkbox-group>
            </div>

            <div class="cart-right">
                <div class="pay-container">
                    <div class="pay-title">结算明细</div>
                    <div class="pay-details" v-if="checkList.length">
                        <div class="pay-detail" v-for="cartId in checkList">
                            <div class="pay-product-name">{{ cart.find(item => item.id === cartId).productDetail.name }}</div>
                            <div class="pay-product-price">{{ cart.find(item => item.id === cartId).specDetail.price * cart.find(item => item.id === cartId).quality }}</div>
                        </div>
                    </div>
                    <div v-else class="empty-check">选择商品查看实际支付价格</div>

                    <div class="pay-text">
                        <div class="pay-text-left">合计：</div>
                        <div class="pay-text-right">{{ total }}</div>
                    </div>

                    <div class="pay-button" @click="openAddressDialog">结算</div>
                </div>
            </div>
        </div>

        <div v-else class="empty-cart">
            <el-icon size="150" color="#ff5000"><ShoppingCart /></el-icon>
            <div class="empty-tip">您的购物车空空如也，去首页逛逛吧</div>
            <div class="link-button" @click="$router.push('/product')">去逛逛</div>
        </div>

        <el-dialog title="选择地址" v-model="showAddressDialog">
            <div class="address-container">
                <el-select v-model="selectedAddress" clearable filterable>
                    <el-option v-for="item in addressList" :key="item.id"
                        :label="item.provinceName + item.cityName + item.districtName + item.details + '（' + item.receiver + '：' + item.phone + '）'"
                        :value="item.id"
                    ></el-option>
                </el-select>
                <el-button @click="pay">确认购买</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { ElMessage } from 'element-plus';
import { computed, onMounted, ref, watch } from 'vue';
import api from '../utils/api';
import { getImageUrl } from '../utils/image'
import Search from '../components/Search.vue';

const cart = ref([])

const allSelected = ref(false)
const search = ref('')

const checkList = ref([])

const showAddressDialog = ref(false)
const addressList = ref({})
const selectedAddress = ref()

const total = computed(() => {
    let total = 0
    for(const cartId of checkList.value) {
        total += cart.value.find(item => item.id === cartId).specDetail.price * cart.value.find(item => item.id === cartId).quality
    }
    return total
})

const changeAllSelected = (value) => {
    if(value) {
        for(const item of cart.value) {
            checkList.value.push(item.id)
        }
    } else {
        checkList.value = []
    }
}

const deleteCart = async(type, deleteId) => {
    try {
        const response = await api.cart.updateCart(JSON.parse(localStorage.getItem('user')).id, {
            cart: cart.value.filter(item => {
                if(type === 'multi') {
                    return !checkList.value.includes(item.id)
                } else if(type === 'single') {
                    return item.id !== deleteId
                } else {
                    return true
                }
            })
        })
        if(response.data.success) {
            ElMessage.success('更新购物车成功')
        } else {
            ElMessage.error(response.data.message || '更新购物车失败')
        }
    } catch(error) {
        ElMessage.error('更新购物车失败')
        console.log(error)
    } finally {
        getCart()
        allSelected.value = false
        checkList.value = []
        search.value = ''
    }
}

const getCart =async() => {
    try {
        const response = await api.cart.getCart(JSON.parse(localStorage.getItem('user')).id, {
            search: search.value,
        })
        if(response.data.success) {
            cart.value = response.data.data
        } else {
            ElMessage.error(response.data.message || '获取购物车信息失败')
        }
    } catch(error) {
        ElMessage.error('获取购物车信息失败')
        console.log(error)
    }
}

const openAddressDialog = () => {
    if(!checkList.value.length) {
        ElMessage.warning('请选择要结算的商品')
        return
    }

    showAddressDialog.value = true
}

const pay = async() => {
    if(!selectedAddress.value) {
        ElMessage.warning('请选择收货地址')
        return
    }

    try {
        const response = await api.cart.pay({
            userId: JSON.parse(localStorage.getItem('user')).id,
            cart: cart.value.filter(item => checkList.value.includes(item.id)),
            total: total.value,
            address: selectedAddress.value,
        })

        if(response.data.success) {
            ElMessage.success('结算成功')
            showAddressDialog.value = false
        } else {
            ElMessage.error(response.data.message || '结算失败')
        }
    } catch(error) {
        ElMessage.error('结算失败')
        console.log(error)
    } finally {
        getCart()
        allSelected.value = false
        checkList.value = []
        search.value = ''
    }
}

const getAddressList = async() => {
    try {
        const response = await api.address.getAddressList()
        if(response.data.success) {
            addressList.value = response.data.data
            if(addressList.value.length) {
                selectedAddress.value = addressList.value.find(item => item.is_default) ? addressList.value.find(item => item.is_default).id : addressList.value[0]
            }
        } else {
            ElMessage.error(response.data.message || '获取用户地址列表失败')
        }
    } catch(error) {
        ElMessage.error('获取用户地址列表失败')
        console.log(error)
    }
}

watch(() => checkList.value, (newVal) => {
    if (cart.value.length > 0) {
        allSelected.value = newVal.length === cart.value.length
    } else {
        allSelected.value = false
    }

    checkList.value = checkList.value.sort((a, b) => a - b)
}, { immediate: true })

onMounted(() => {
    getCart()
    getAddressList()
})
</script>

<style setup>
.cart-container {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.cart {
    display: flex;
    flex-direction: row;
    height: 100%;
}

.cart-left,
.cart-right {
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.cart-left::-webkit-scrollbar,
.cart-right::-webkit-scrollbar {
    display: none;
}

.cart-left {
    width: 75%;
}

.header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}

.header-left{
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 20px;
}

.delete-button {
    background-color: #fff;
    border: 1px solid #ebebeb;
    color: #1f1f1f;
    border-radius: 8px;
    font-size: 14px;
    height: 25px;
    line-height: 25px;
    padding-left: 12px;
    padding-right: 12px;
    width: 30px;
    text-align: center;
    cursor: pointer;
}

.cutline {
    width: auto;
    height: 0px;
    border: 1px solid #ccc;
    margin: 20px 0;
}

.cart-items {
    display: flex;
    flex-direction: column;
    margin-top: 20px;
    gap: 20px;
}

.cart-item {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    align-items: center;
}

.cart-item-left {
    display: flex;
    flex-direction: row;
    align-items: center;
}

.product-image {
    width: 100px;
    height: auto;
    object-fit: contain;
}

.product-name-container {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.product-name,
.product-spec {
    color: #1f1f1f;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
}

.product-spec {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12px;
    color: #666;
}

.product-details {
    display: flex;
    flex-direction: column;
    color: #7a7a7a;
    font-size: 12px;
    line-height: 18px;
    word-break: break-all;
    font-family: system-ui;
    margin: auto;
    margin-left: 15px;
    font-weight: bold;
}

.price {
    font-size: 16px;
    font-weight: 600;
    color: rgb(255, 0, 54);
    font-family: AlibabaSans102v1TaoBao-Bold;
    margin: auto;
}

.cart-right {
    width: 25%;
}

.pay-container {
    border: 1px solid #ddd;
    border-radius: 15px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin: auto;
    width: 90%;
}

.pay-title {
    color: #1f1f1f;
    font-size: 16px;
    font-weight: 600;
    line-height: 24px;
    font-family: system-ui;
}

.pay-details {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.pay-detail {
    display: flex;
    flex-direction: row;
    align-items: center;
}

.pay-product-name {
    color: #1f1f1f;
    font-size: 14px;
    font-weight: 500;
    margin-right: auto;
}

.pay-product-price {
    color: #ff5000;
    font-weight: bold;
    font-size: 16px;
}

.empty-check {
    color: #ff5000;
    font-size: 16px;
    font-weight: 600;
    text-align: center;
}

.pay-text {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}

.pay-text-left,
.pay-text-right {
    font-size: 14px;
    font-weight: 500;
}

.pay-text-left {
    color: rgb(31, 31, 31);
}

.pay-text-right {
    color: #ff5000;
    font-size: 16px;
    font-weight: bold;
}

.pay-button {
    background-color: #ff5000;
    border-radius: 12px;
    color: #fff;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    line-height: 30px;
    height: 30px;
    width: 80px;
    text-align: center;
    margin: auto;
}

.empty-cart {
    width: 100%;
    margin: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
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

.address-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 30px;
}
</style>