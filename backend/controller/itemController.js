import Shop from "../models/shopModel.js";
import Item from "../models/itemsSchema.js"
import {uploadToCloudinary} from "../utils/streamifier.js"

export const createItem = async(req, res) => {
    try{
        const shop = await Shop.findOne({owner: req.userId});
        const {name, category,  price, foodType} = req.body;
        let image = {};
        if(!shop){
            return res.status(400).json({message: "Shop not found"})
        }
            if(req.file){
                const result = await uploadToCloudinary(req.file.buffer)
                image ={
                url: result.secure_url,
                fileName: result.public_id
            }
        }
        
        const item = await Item.create({
            name, 
            image,
            category,
            price,
            foodType,
            shop: shop._id
        })

        await shop.items.push(item._id);
        await shop.save();
        await shop.populate("items owner");

        console.log(shop);
        res.status(201).json({message: "Item created successfully", shop})
    }
    catch(err) {
        console.error(err);
        res.status(500).json({message: "Internal server error"})
    }
}

export const editItem = async(req,res) => {
    try{
        const {itemId} = req.params;
        const {name, category,  price, foodType} = req.body; 
        let image = {};
        if(req.file){
            const result = await uploadToCloudinary(req.file.buffer)
            image ={
                url: result.secure_url,
                fileName: result.public_id
            }
        }
        const item = await Item.findByIdAndUpdate(itemId, {
            name, category,  price, foodType, image,
        }, {new: true})
        if(!item) {
            return res.status(404).json({message: "Item not found"});
        };
        const shop = await Shop.findOne({owner: req.userId}).populate("items owner");

        return res.status(200).json({message: "Item updated successfully", shop})
    }
    catch(err) {
        console.error(err);
        return res.status(500).json({message: "Internal server error in Item Controller", err})
    }
}

export const deleteItem = async(req, res) => {
    try {
        let {itemId} = req.params;
        const shop = await Shop.findOne({owner: req.useId});
        if(!itemId){
            return res.status(400).json({message: "Item ID is required"})
        }
        const item = await Item.findByIdAndDelete(itemId);
        shop.filter(i => i._id !== itemId);
        await shop.save();
        shop.populate("owner", {
            path: "items",
            options: {sort: {createdAt: -1}}
        })
        res.status(200).json({message: "Item deleted successfully", shop})
    } catch (error) {
        return res.status(401).json({message: "something went wrong in deleting item", error})
    }
}

export const getItemById = async(req, res) => {
    try {
        let {itemId} = req.params;
        if(!itemId){
            return res.status(400).json({message: "Item ID is required"})
        }
        const item = await Item.findById(itemId);
        return res.status(200).json({message: "Item Fetched Successfully", item});
    } catch(err) {
        return res.status(500).json({message: "Internal server error in fetching item", err})
    }
}

export const rating = async(req, res) => {
    try {
        let {itemId, rating} = req.body;
        const numericRating = Number(rating);
        if(!itemId || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5){
            return res.status(400).json({message: "Item ID and a rating from 1 to 5 are required"})
        }
        const item = await Item.findById(itemId);
        if(!item){
            return res.status(404).json({message: "Item not found"})
        }

        const currentCount = item.rating?.count ?? 0;
        const currentAverage = item.rating?.average ?? 0;
        const newCount = currentCount + 1;
        item.rating.average = (currentAverage * currentCount + numericRating) / newCount;
        item.rating.count = newCount;
        await item.save();
        
        console.log("Item rating updated successfully", item.rating);

        return res.status(200).json({rating: item.rating});
        
    } catch(err) {
        return res.status(500).json({message: "Internal server error in rating item", error: err.message, err});
    }
}