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
                :loop="true"
                :auto-height="false"
                @swiper="onSwiperInit"
                class="product-swiper"
            >
                <swiper-slide class="swiper-item-image">
                    <img :src="getImageUrl(product.main_image)" alt="" class="product-image">
                </swiper-slide>
                
                <swiper-slide class="swiper-item-details">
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

            <div class="more-products">
                <div v-for="item in (bottomIndex === 0 ? sameCategoryProduct : sameCreaterProduct)" :key="item.id" class="more-product" @click="$router.push(`/product-details/${item.id}`)">
                    <div class="product-image-container">
                        <img :src="getImageUrl(item.main_image)" alt="" class="more-product-image">
                    </div>
                    <div class="more-product-name">{{ item.name }}</div>
                    <div class="more-brand-name">{{ item.brandName }}</div>
                </div>
            </div>
        </div>

        <div class="continer-right">
            <div class="right-top">
                <div class="right-top-name">{{ product.name }}</div>
                <div class="return-button" @click="$router.push('/product')">返回</div>
            </div>
            <div class="total">
                <div class="total-text">总计</div>
                <div class="total-number">{{ currentPrice * quality }}</div>
            </div>
            <div class="cutline"></div>

            <div class="spec-container">
                <div class="spec-item" v-for="item in productSpec.specifications || []" :key="item.id">
                    <div class="spec-tag">{{ item.name }}</div>
                    <div class="spec-values">
                        <div class="spec-value-tag" 
                            :class="{
                                'active': selectedSpec.includes(value.id),
                                'disabled': !isSpecValueAvailable(item.id, value.id)
                            }" 
                            v-for="value in item.values || []" 
                            :key="value.id" 
                            @click="selectSpecValue(item.id, value.id)"
                        >
                            {{ value.name }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="cutline"></div>

            <div class="quality-container">
                <div class="right-title">数量</div>
                <template v-if="productSpec.combinations?.length && selectedCombinationId">
                    <div class="right-title" v-if="(product.min_order_quantity || 1) > currentStock">
                        该商品库存不足，暂不支持购买
                    </div>
                    <el-input-number v-else v-model="quality" :min="product.min_order_quantity || 1" :max="currentStock"></el-input-number>
                </template>
                <div class="right-title" v-else>加载中...</div>
            </div>

            <template v-if="productSpec.combinations?.length && selectedCombinationId">
                <div class="disabled-button" v-if="(product.min_order_quantity || 1) > currentStock">
                    库存不足
                </div>

                <div class="buttons" v-else>
                    <div class="button-left" @click="addCart"><el-icon size="35" style="margin: auto;"><ShoppingCart /></el-icon></div>
                    <div class="button-right" @click="showAddressDialog = true">立即购买</div>
                </div>
            </template>
            <div class="right-title" v-else>加载中...</div>
            
        </div>

        <el-dialog title="选择地址" v-model="showAddressDialog">
            <div class="address-container">
                <el-select v-model="selectedAddress" clearable filterable>
                    <el-option v-for="item in addressList" :key="item.id"
                        :label="item.provinceName + item.cityName + item.districtName + item.details + '（' + item.receiver + '：' + item.phone + '）'"
                        :value="item.id"
                    ></el-option>
                </el-select>
                <el-button @click="buy">确认购买</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script setup>
import { useRoute, onBeforeRouteUpdate, useRouter } from 'vue-router';
import api from '../utils/api';
import { ElMessage } from 'element-plus';
import { onMounted, ref, computed } from 'vue';
import { getImageUrl } from '../utils/image';
import { Swiper, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

const route = useRoute()
const router = useRouter()
const productId = ref(route.params.id)

const product = ref({})

const swiperInstance = ref(null)
const modules = [Autoplay, Pagination, Navigation]

const bottomBarItems = ['同类推荐', '本店推荐']
const bottomIndex = ref(0)

const sameCategoryProduct = ref([])
const sameCreaterProduct = ref([])

const productSpec = ref({
    combinations: [],
    specifications: []
})
const selectedSpec = ref([])
const selectedCombinationId = ref()

const quality = ref(0)

const showAddressDialog = ref(false)
const addressList = ref([])
const selectedAddress = ref()

const currentStock = computed(() => {
    const combination = productSpec.value.combinations?.find(
        item => item.id === selectedCombinationId.value
    )
    return combination?.stock || 0
})

const onSwiperInit = (swiper) => {
    swiperInstance.value = swiper
}

const currentPrice = computed(() => {
    if (!productSpec.value?.combinations?.length) return '0.00'
    const index = productSpec.value.combinations.findIndex(item => item.id === selectedCombinationId.value) || 0
    return productSpec.value.combinations[index]?.price || '0.00'
})

const getProductDetails = async() => {
    try {
        const response = await api.product.getProductDetails(productId.value)
        if(response.data.success) {
            product.value = response.data.data.product
            productSpec.value = response.data.data.spec

            for(const item of productSpec.value.combinations) {
                item.spec_combination = item.spec_combination
                    .replace('[','')
                    .replace(']','')
                    .split(',')
                    .map(item => Number(item))
            }
            
            if (productSpec.value.combinations.length > 0) {
                const availableCombination = productSpec.value.combinations.find(
                    combination => combination.stock > 0
                );
                
                if (availableCombination) {
                    selectedCombinationId.value = availableCombination.id
                    selectedSpec.value = [...availableCombination.spec_combination]
                } else {
                    selectedCombinationId.value = productSpec.value.combinations[0].id
                    selectedSpec.value = [...productSpec.value.combinations[0].spec_combination]
                    ElMessage.warning('所有规格组合均无库存')
                }
            }

            quality.value = product.value.min_order_quantity || 1

            getProductByCategory()
            getProductByCreater()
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

const getProductByCategory = async() => {
    try {
        const response = await api.product.getProducts({
            page: 1,
            size: 6,
            category: product.value.category_id,
            except: product.value.id,
        })
        if(response.data.success) {
            sameCategoryProduct.value = response.data.data
        } else {
            ElMessage.error(response.data.message || '获取同类商品失败')
        }
    } catch(error) {
        ElMessage.error('获取同类商品失败')
        console.log(error)
    }
}

const getProductByCreater = async() => {
    try {
        const response = await api.product.getProducts({
            page: 1,
            size: 6,
            creater: product.value.creater_id,
            except: product.value.id,
        })
        if(response.data.success) {
            sameCreaterProduct.value = response.data.data
        } else {
            ElMessage.error(response.data.message || '获取本店商品失败')
        }
    } catch(error) {
        ElMessage.error('获取本店商品失败')
        console.log(error)
    }
}

const isArraySame = (a, b) => {
    if (!a || !b) return false
    if (a.length !== b.length) return false
    const sortedA = [...a].sort()
    const sortedB = [...b].sort()
    return sortedA.every((val, index) => val === sortedB[index])
}

const isSpecValueAvailable = (specId, valueId) => {
    if (!productSpec.value?.combinations?.length) return false

    if (selectedSpec.value.length === 0) {
        const availableCombos = productSpec.value.combinations.filter(combo => 
            combo.spec_combination.includes(valueId) && combo.stock > 0
        )
        return availableCombos.length > 0
    }
    const currentSpec = productSpec.value.specifications.find(s => s.id === specId)
    if (!currentSpec) return false
    
    const currentSpecValueIds = currentSpec.values.map(v => v.id)
    const tempSelected = [
        ...selectedSpec.value.filter(id => !currentSpecValueIds.includes(id)),
        valueId
    ]
    return productSpec.value.combinations.some(combo => 
        isArraySame(combo.spec_combination, tempSelected) && combo.stock > 0
    )
}

const findCombination = (tempSelectedSpec) => {
    const index = productSpec.value.combinations.findIndex(item => 
        isArraySame(item.spec_combination, tempSelectedSpec)
    )
    if (index >= 0) {
        selectedCombinationId.value = productSpec.value.combinations[index].id
    }
    return index >= 0
}

const selectSpecValue = (specId, specValueId) => {
    if (!isSpecValueAvailable(specId, specValueId)) {
        ElMessage.warning('该规格组合暂无库存')
        return
    }
    const currentSpec = productSpec.value.specifications.find(s => s.id === specId)
    if (!currentSpec) return
    
    const currentSpecValueIds = currentSpec.values.map(v => v.id)
    const tempSelectedSpec = [
        ...selectedSpec.value.filter(id => !currentSpecValueIds.includes(id)),
        specValueId
    ]

    if (findCombination(tempSelectedSpec)) {
        selectedSpec.value = tempSelectedSpec
    }
}

const addCart = async() => {
    try {
        const response = await api.cart.addCart({
            productId: productId.value,
            specCombination: selectedCombinationId.value,
            quality: quality.value,
        })

        if(response.data.success) {
            ElMessage.success('添加购物车成功')
        } else {
            ElMessage.error(response.data.message || '添加购物车失败')
        }
    } catch(error) {
        ElMessage.error('添加购物车失败')
        console.log(error)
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

const buy = async() => {
    if(!selectedAddress.value) {
        ElMessage.warning('请选择收货地址')
        return
    }

    try {
        const response = await api.product.buy({
            productId: productId.value,
            specCombination: selectedCombinationId.value,
            quality: quality.value,
            total: currentPrice.value * quality.value,
            address: selectedAddress.value,
        })

        if(response.data.success) {
            ElMessage.success('购买成功')
        } else {
            ElMessage.error(response.data.message || '购买失败')
        }

        router.push('/product')
    } catch(error) {
        ElMessage.error('购买失败')
        console.log(error)
    }
}

onMounted(() => {
    getProductDetails()
    getAddressList()
})

onBeforeRouteUpdate((to, from) => {
    const newId = to.params.id
    if (newId) {
        productId.value = newId
        getProductDetails()
    }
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
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.continer-left::-webkit-scrollbar,
.continer-right::-webkit-scrollbar {
    display: none;
}

.continer-left {
    width: 55%;
}

.product-swiper {
    width: 100%;
    min-height: 400px;
    border-radius: 8px;
    background-color: transparent;
}

.swiper-item-image {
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

.swiper-item-details {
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

.more-products {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-items: center;
    gap: 10px;
}

.more-product {
    display: flex;
    flex-direction: column;
    height: 250px;
    margin: auto;
}

.product-image-container {
    width: 100%;
    height: 60%;
    margin: auto;
    overflow: hidden;
    border-radius: 10px;
}

.more-product-image {
    width: 100%;
    height: auto;
    object-fit:cover;
    margin: auto;
    border-radius: 10px;
}

.more-product-name {
    color: rgba(9, 9, 10, .92);
    font-family: PingFangSC-Medium;
    font-size: 16px;
    font-weight: 500;
}

.more-brand-name {
    font-size: 14px;
    margin-top: 8px;
    color: #50607a;;
    font-family: AlibabaSans102v1TaoBao-Bold;
}

.continer-right {
    width: 45%;
}

.right-top {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
}

.right-top-name {
    color: rgba(9, 9, 10, .92);
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 20px;
}

.return-button {
    width: 50px;
    height: 25px;
    font-size: 12px;
    line-height: 25px;
    border-radius: 8px;
    text-align: center;
    background: #ff5000;
    cursor: pointer;
}

.total {
    display: flex;
    flex-direction: row;
    align-items: baseline;
    gap: 10px;
}

.total-text {
    font-size: 14px;
    font-weight: 500;
    color: #FF5000;
}

.total-number {
    font-size: 28px;
    font-weight: 600;
    color: #FF5000;
}

.cutline {
    width: auto;
    height: 0px;
    border: 1px solid #ccc;
    margin: 20px 0;
}

.spec-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.spec-item {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.spec-tag {
    color: rgba(9, 9, 10, .68);
    font-size: 14px;
    font-weight: 500;
}

.spec-values {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12px;
}

.spec-value-tag {
    padding: 8px 16px;
    border: 1px solid #e5e5e5;
    border-radius: 10px;
    font-size: 14px;
    color: rgba(9, 9, 10, .92);
    cursor: pointer;
    transition: all 0.3s;
    background-color: white;
}

.spec-value-tag:hover:not(.disabled):not(.active) {
    border-color: #FF5000;
    color: #FF5000;
}

.spec-value-tag.active {
    border-color: #FF5000;
    color: #FF5000;
    background-color: rgba(255, 80, 0, 0.05);
}

.spec-value-tag.disabled {
    background-color: #f5f5f5;
    border-color: #ddd;
    color: #999;
    cursor: not-allowed;
    opacity: 0.6;
}

.quality-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.right-title {
    font-size: 14px;
    font-weight: 500;
    color: rgba(9, 9, 10, .48);
}

.disabled-button {
    width: 50%;
    margin: 0 auto;
    margin-top: auto;
    height: 50px;
    text-align: center;
    background-color: grey;
    border-radius: 10px;
    font-size: 16px;
    font-weight: bold;
    line-height: 50px;
    cursor: not-allowed;
}

.buttons {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 50%;
    margin: 0 auto;
    margin-top: auto;
    height: 50px;
}

.button-left {
    width: 20%;
    height: 100%;
    background: linear-gradient(90deg, rgb(255, 203, 0), rgb(255, 148, 2));
    border-radius: 10px 0 0 10px;
    display: flex;
    align-items: center;
    cursor: pointer;
}

.button-right {
    width: 80%;
    height: 100%;
    background: linear-gradient(90deg, rgb(255, 119, 0), rgb(255, 73, 0));
    text-align: center;
    line-height: 50px;
    border-radius: 0 10px 10px 0;
    cursor: pointer;
    font-size: 16px;
    font-weight: bold;
}

.address-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 30px;
}
</style>