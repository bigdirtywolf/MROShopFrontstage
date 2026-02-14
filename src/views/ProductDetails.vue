<template>
    <div class="product-details-container">
        <div class="continer-left">
            <swiper
                :modules="modules"
                :slides-per-view="1"
                :space-between="0"
                :autoplay="false"
                :pagination="{ clickable: true }"
                :navigation="true"
                :loop="false"
                @swiper="onSwiperInit"
                class="product-swiper"
            >
                <swiper-slide class="carousel-item-image">
                    <img :src="getImageUrl(product.main_image)" alt="" class="product-image">
                </swiper-slide>
                
                <swiper-slide class="carousel-item-details">
                    <div class="detail-item">
                        <div class="detail-name">品牌</div>
                        <div class="detail-text">{{ product.brandName }}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-name">材质</div>
                        <div class="detail-text">{{ product.material }}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-name">认证信息</div>
                        <div class="detail-text">{{ product.certification }}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-name">危险等级</div>
                        <div class="detail-text">{{ getHazardousText(product.hazardous_level) }}</div>
                    </div>
                </swiper-slide>
            </swiper>
            
            <div class="left-bottom-bar">
                <div class="bottom-bar-item" :class="{'active': bottomIndex === index}" v-for="(item, index) in bottomBarItems" :key="index" @click="bottomIndex = index">{{ item }}</div>
            </div>
        </div>

        <div class="continer-right">
        </div>
    </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
import api from '../utils/api';
import { ElMessage } from 'element-plus';
import { onMounted, ref } from 'vue';
import { getImageUrl } from '../utils/image';
import { Swiper, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

const route = useRoute()
const productId = route.query.productId

const product = ref({})

const swiperInstance = ref(null)
const modules = [Autoplay, Pagination, Navigation]

const bottomBarItems = ['同类推荐', '本店推荐']
const bottomIndex = ref(0)

const onSwiperInit = (swiper) => {
    swiperInstance.value = swiper
}

const getProductDetails = async() => {
    try {
        const response = await api.product.getProductDetails(productId)
        if(response.data.success) {
            product.value = response.data.data
        } else {
            ElMessage.error(response.data.message || '获取商品详情失败')
        }
    } catch(error) {
        ElMessage.error('获取商品详情失败')
        console.log(error)
    }
}

const getHazardousText = (level) => {
    const hazardousText = {
        '0': '无危险',
        '1': '低危险',
        '2': '中危险',
        '3': '高危险',
        '4': '剧毒/爆炸',
    }
    return hazardousText[level] || level
}

onMounted(() => {
    getProductDetails()
})
</script>

<style scoped>
.product-details-container {
    display: flex;
    flex-direction: row;
    height: 100%;
}

.continer-left,
.continer-right {
    padding: 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

.continer-left {
    width: 55%; 
    border-right: 2px solid black;
}

.product-swiper {
    width: 100%;
    height: 400px;
    border-radius: 8px;
    background-color: transparent;
}

.carousel-item-image {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
}

.product-image {
    width: auto;
    height: 100%;
    margin: auto;
    border-radius: 10px;
    object-fit: contain;
}

.carousel-item-details {
    display: flex;
    flex-direction: column;
    background-color: rgba(0, 0, 0, .03);
    padding: 25px;
    gap: 20px;
    height: 100%;
    box-sizing: border-box;
}

.detail-item {
    display: flex;
    flex-direction: row;
    width: 60%;
    margin: 0 auto;
}

.detail-name,
.detail-text {
    font-family: PingFang SC;
    font-size: 14px;
    font-weight: 400;
}

.detail-name {
    width: 80px;
    color: rgba(9, 9, 10, .48);
}

.detail-text {
    flex: 1;
    color: rgba(9, 9, 10, .92);
}

:deep(.swiper-button-prev),
:deep(.swiper-button-next) {
    width: 36px;
    height: 36px;
    background-color: rgba(0, 0, 0, 0.3);
    border-radius: 50%;
    color: white;
    font-size: 10px;
}

.left-bottom-bar {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 5px;
    gap: 25px;
    margin-top: 10px;
}

.bottom-bar-item {
    color: black;
    font-weight: 500;
    cursor: pointer;
    font-family: PingFang SC;
    font-size: 16px;
}

.bottom-bar-item.active {
    color: #ff5000;
    border-bottom: 2px solid #ff5000;
}

.continer-right {
    width: 45%;
    border-left: 2px solid black;
}
</style>