const { z } = require('zod');

const generateQuizSchema = z.object({
  topic: z.string().min(2, "נושא המבחן חייב להכיל לפחות 2 תווים"),
  
  difficulty: z.enum(['easy', 'normal', 'hard', 'expert'], {
    errorMap: () => ({ message: "רמת הקושי חייבת להיות easy, normal, hard או expert" })
  }),
  
  forceCreate: z.boolean().optional(), 
  isPublic: z.boolean().optional(),

  
});


const submitQuizSchema = z.object({
  answers: z.array(z.number().min(0)).nonempty("חובה לשלוח מערך תשובות")
});

module.exports = { 
  generateQuizSchema, 
  submitQuizSchema 
};