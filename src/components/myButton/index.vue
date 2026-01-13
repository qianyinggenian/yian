<script>
export default {
  components: {},
  data () {
    return {};
  },
  props: {
    label: {
      type: String,
      default: '按钮'
    },
    iconClass: {
      type: String,
      default: ''
    },
    size: {
      type: String,
      default: 'small'
    },
    svgSize: {
      type: Number,
      default: 12
    },
    fill: {
      type: String,
      default: '#034a6c'
    }
  },
  computed: {},
  watch: {},
  created () {},
  mounted () {},
  methods: {
    handleClick () {
      this.$emit('onClick');
    }
  }
};
</script>

<template>
<el-button
    v-bind="$attrs"
    v-on="$listeners"
    :size="size"
    @click="handleClick">
  <svg-icon
      v-if="iconClass"
      :size="svgSize"
      :icon-class="iconClass"
      :fill="fill?fill: ''"
  >
  </svg-icon>
  {{ label }}
</el-button>
</template>

<style scoped lang="scss">

</style>
