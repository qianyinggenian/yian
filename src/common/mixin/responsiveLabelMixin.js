import { debounce } from 'src/common/js/utils';
export default {
  data () {
    return {
      labelPosition: 'left'
    };
  },
  props: {
    breakpoint: {
      type: Number,
      default: 1600
    }
  },
  mounted () {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    handleResize: debounce((vm) => {
      const width = window.innerWidth;
      vm.labelPosition = width < vm.breakpoint ? 'top' : 'left';
    }, 100)
  }
};
