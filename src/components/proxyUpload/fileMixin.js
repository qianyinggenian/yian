export default {
  data () {
    return {
      imageTypes: ['jpg', 'jpeg', 'png', 'gif'],
      pdf: ['pdf'],
      audio: ['mp3', 'wav'],
      video: ['mp4', 'avi', 'wmv'],
      doc: ['doc', 'docx'],
      excel: ['xls', 'xlsx'],
      ppt: ['ppt', 'pptx'],
      zip: ['zip', 'rar', '7z']
    };
  },
  computed: {
    iconClassFn () {
      return (fileType) => {
        const type = fileType.toLowerCase();
        if (this.imageTypes.includes(type)) {
          return 'images';
        } else if (this.pdf.includes(type)) {
          return 'pdf';
        } else if (this.doc.includes(type)) {
          return 'word';
        } else if (this.excel.includes(type)) {
          return 'excel';
        } else if (this.ppt.includes(type)) {
          return 'ppt';
        } else {
          return 'file';
        }
      };
    }
  },
  methods: {

  }
};
