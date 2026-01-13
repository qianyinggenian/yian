<script>
import list from './comp/list.vue';
export default {
  components: { list },
  data () {
    return {};
  },
  props: {},
  computed: {},
  watch: {},
  created () {},
  mounted () {},
  methods: {}
};
</script>

<template>
  <layout :is-show-left="false">
    <div slot="right" class="right">
      <list ref="listRef"/>
    </div>
  </layout>
</template>

<style scoped lang="scss">

</style>
