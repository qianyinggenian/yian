<script>

import proxyDialog from '@/components/proxyDialog/index.vue';
export default {
  name: 'index',
  components: { proxyDialog },
  data () {
    return {
      isShowDialog: false,
      type: 'add'
    };
  },
  props: {},
  computed: {},
  created () {},
  mounted () {
  },
  methods: {
    handleClose () {
      this.$emit('close');
    }
  }
};
</script>

<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShowDialog"
      @close="handleClose"
      :is-show-footer="type !== 'show'"
  ></proxy-dialog>
</template>

<style scoped lang="scss">

</style>
