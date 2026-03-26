<template>
    <div class="not-found-container">
        <div class="content-wrapper">
            <div class="bg-circles">
                <div class="circle circle-1"></div>
                <div class="circle circle-2"></div>
                <div class="circle circle-3"></div>
            </div>

            <div class="error-code">
                <span class="digit">4</span>
                <div class="zero-wrapper">
                    <svg class="zero-ring" viewBox="0 0 120 120" fill="none">
                        <circle cx="60" cy="60" r="54" stroke="url(#gradient)" stroke-width="3" stroke-dasharray="8 4"/>
                        <circle cx="60" cy="60" r="45" stroke="url(#gradient)" stroke-width="2" stroke-dasharray="6 3"/>
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="#a855f7"/>
                                <stop offset="100%" stop-color="#c084fc"/>
                            </linearGradient>
                        </defs>
                    </svg>
                    <span class="zero-digit">0</span>
                </div>
                <span class="digit">4</span>
            </div>

            <h1 class="title">页面迷路了</h1>
            <p class="description">
                抱歉，您访问的页面不存在或已被移除<br>
                请检查链接地址或返回首页
            </p>

            <div class="actions">
                <button class="btn btn-primary" @click="$router.push('/')">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none">
                        <path d="M3 9L12 3L21 9L12 15L3 9Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M5 12V19H19V12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    返回首页
                </button>
                <button class="btn btn-secondary" @click="$router.go(-1)">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none">
                        <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    返回上一页
                </button>
            </div>

            <div class="floating-particles">
                <div v-for="i in 20" :key="i" class="particle" :style="getParticleStyle()"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
const getParticleStyle = () => {
    const size = 2 + Math.random() * 6
    const left = Math.random() * 100
    const top = Math.random() * 100
    const duration = 3 + Math.random() * 4
    const delay = Math.random() * 2
    return {
        width: `${size}px`,
        height: `${size}px`,
        left: `${left}%`,
        top: `${top}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`
    }
}
</script>

<style scoped>
.not-found-container {
    position: relative;
    min-height: 100vh;
    background: linear-gradient(135deg, #faf5ff 0%, #ffffff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    font-family: 'Segoe UI', 'Inter', 'Poppins', system-ui, -apple-system, sans-serif;
}

.content-wrapper {
    position: relative;
    z-index: 2;
    text-align: center;
    padding: 2rem;
    animation: fadeInUp 0.8s ease-out;
}

.bg-circles {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
}

.circle {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(168, 85, 247, 0.1), rgba(168, 85, 247, 0.02));
    animation: float 20s infinite ease-in-out;
}

.circle-1 {
    width: 300px;
    height: 300px;
    top: -150px;
    right: -100px;
    animation-delay: 0s;
}

.circle-2 {
    width: 500px;
    height: 500px;
    bottom: -200px;
    left: -200px;
    animation-delay: -5s;
}

.circle-3 {
    width: 200px;
    height: 200px;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation-delay: -10s;
}

.error-code {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 2rem;
    position: relative;
    z-index: 2;
}

.digit {
    font-size: 8rem;
    font-weight: 800;
    background: linear-gradient(135deg, #a855f7 0%, #c084fc 50%, #a855f7 100%);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: shimmer 3s linear infinite;
    text-shadow: 0 0 30px rgba(168, 85, 247, 0.3);
}

.zero-wrapper {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.zero-ring {
    position: absolute;
    width: 120px;
    height: 120px;
    animation: spin 20s linear infinite;
}

.zero-digit {
    font-size: 8rem;
    font-weight: 800;
    background: linear-gradient(135deg, #a855f7 0%, #c084fc 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    position: relative;
    z-index: 1;
}

.title {
    font-size: 2rem;
    font-weight: 600;
    color: #fff;
    margin: 0 0 1rem 0;
    letter-spacing: -0.02em;
    background: linear-gradient(135deg, #a855f7, #c084fc);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

.description {
    font-size: 1rem;
    color: #6b7280;
    line-height: 1.6;
    margin-bottom: 2.5rem;
    max-width: 500px;
    }

.actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
    position: relative;
    z-index: 2;
}

.btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.8rem;
    font-size: 1rem;
    font-weight: 500;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    font-family: inherit;
    position: relative;
    overflow: hidden;
}

.btn-icon {
    width: 20px;
    height: 20px;
}

.btn-primary {
    background: linear-gradient(135deg, #a855f7 0%, #c084fc 100%);
    color: white;
    box-shadow: 0 4px 15px rgba(168, 85, 247, 0.3);
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(168, 85, 247, 0.4);
    background: linear-gradient(135deg, #c084fc 0%, #a855f7 100%);
}

.btn-primary:active {
    transform: translateY(0);
}

.btn-secondary {
    background: rgba(168, 85, 247, 0.15);
    color: #a855f7;
    border: 1px solid rgba(168, 85, 247, 0.3);
    backdrop-filter: blur(10px);
}

.btn-secondary:hover {
    background: rgba(168, 85, 247, 0.25);
    border-color: rgba(168, 85, 247, 0.5);
    transform: translateY(-2px);
}

.floating-particles {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
}

.particle {
    position: absolute;
    background: radial-gradient(circle, #a855f7, #c084fc);
    border-radius: 50%;
    opacity: 0;
    animation: particleFloat 3s ease-in-out infinite;
    filter: blur(1px);
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes shimmer {
    0% {
        background-position: 0% 50%;
    }
    50% {
        background-position: 100% 50%;
    }
    100% {
        background-position: 0% 50%;
    }
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

@keyframes float {
    0%, 100% {
        transform: translateY(0) scale(1);
    }
    50% {
        transform: translateY(-20px) scale(1.05);
    }
}

@keyframes particleFloat {
    0% {
        opacity: 0;
        transform: scale(0) translateY(0);
    }
    20% {
        opacity: 0.6;
    }
    80% {
        opacity: 0.3;
    }
    100% {
        opacity: 0;
        transform: scale(1) translateY(-100px);
    }
}

@media (max-width: 768px) {
    .digit, .zero-digit {
        font-size: 5rem;
    }
    
    .zero-ring {
        width: 80px;
        height: 80px;
    }
    
    .title {
        font-size: 1.5rem;
    }
    
    .description {
        font-size: 0.9rem;
        padding: 0 1rem;
    }
    
    .btn {
        padding: 0.6rem 1.4rem;
        font-size: 0.9rem;
    }
}

@media (max-width: 480px) {
    .error-code {
        gap: 0.5rem;
    }
    
    .digit, .zero-digit {
        font-size: 3.5rem;
    }
    
    .zero-ring {
        width: 60px;
        height: 60px;
    }
    
    .actions {
        gap: 0.75rem;
    }
    
    .btn {
        padding: 0.5rem 1.2rem;
        font-size: 0.85rem;
    }
}
</style>