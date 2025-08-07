<template>
    <div class="main-container">  
      <div class="question-container">
          <div class="question-icon">
              <i class="fas fa-question-circle"></i>
          </div>
          <div class="question-text">
              <p>{{ question.user_comment }}</p>
              <p>{{ question.username }} - {{ formatDate(question.created_at) }}</p>
          </div>
      </div>
  
      <div class="answer-container" style="border: none;">
          <div class="answer-icon">
              <i class="fas fa-comment-dots"></i>
          </div>
          <div class="answer-text">
              <p>{{ question.admin_reply }}</p>
              <p>Admin Reply - {{ formatDate(question.updated_at) }}</p>
          </div>
      </div>
    </div>
</template>
  
<script>
  export default {
    name: 'ProductQuestionCard',
    props: {
      question: {
        type: Object,
        required: true
      }
    },
    methods: {
      formatDate(date) {
        return new Date(date).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      }
    }
  }
  </script>
  
  
  
<style scoped>
.main-container{
    width: 100%;
    height: auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}
.question-container,.answer-container{
    width: 100%;
    height: auto;
    display: flex;
    border-top: 1px solid #E0E0E0;
        padding-bottom: 20px;

}
.question-icon,.answer-icon{
    width: 5%;
    height: auto;
    display: flex;
    justify-content: flex-start;
    align-items: center;
}
.question-icon i{
    color: #277cb4;
    font-size: 20px;
}
.question-text,.answer-text{
    height: auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
}
.question-text,.answer-text :first-child{
    font-weight: bold;
    font-size: 14px;
}
.question-text :last-child,
.answer-text :last-child {
  color: #9e9e9e;
  font-size: 12px;
}

.answer-icon i{
    color: grey;
    font-size: 20px;
}
@media screen and (max-width: 600px) {
    .question-icon i{
        font-size: 16px;
    }
    .answer-icon i{
        font-size: 16px;
    }
    .question-text,.answer-text :first-child{
        font-size: 12px;
    }
    .question-icon,.answer-icon{
        width: 10%;
        padding-right: 2px;
    }
    
}

</style>