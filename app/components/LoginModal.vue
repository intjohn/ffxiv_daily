<script setup>
const { open } = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <CommonModal :open="open" title="登入" @close="$emit('close')">
    <div class="login-modal-content">
      <p>請使用Google帳號登入</p>
      <GoogleLoginBtn />
    </div>
  </CommonModal>
</template>

<style scoped>
.login-modal-content {
  width: 350px;
}
</style>
