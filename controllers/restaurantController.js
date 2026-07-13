import restaurantModel from "../models/restaurantModel.js";

// Get restaurant status
const getStatus = async (req, res) => {
    try {
        let restaurant = await restaurantModel.findOne({});
        if (!restaurant) {
            restaurant = await restaurantModel.create({ isOpen: true });
        }
        res.json({ success: true, isOpen: restaurant.isOpen });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Toggle restaurant open/close
const toggleStatus = async (req, res) => {
    try {
        let restaurant = await restaurantModel.findOne({});
        if (!restaurant) {
            restaurant = await restaurantModel.create({ isOpen: true });
        }
        restaurant.isOpen = !restaurant.isOpen;
        await restaurant.save();
        res.json({ success: true, isOpen: restaurant.isOpen });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { getStatus, toggleStatus };