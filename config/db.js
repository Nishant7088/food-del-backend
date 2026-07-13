import mongoose from "mongoose";

export const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://Nishant:6474268@cluster0.ribep.mongodb.net/FOOD-DEL')
        .then(() => console.log("DB Connected"));
};