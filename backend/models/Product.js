const mongoose=require("mongoose");
const embeddings=require("../utils/embeddings");
const productSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    price:{
        type:Number,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    discount:{
        type:Number,
        
    },
    sku:{
        type:String,
        required:true,
        unique:true
    },
    
    category:{
        type:String,
        required:true
    },
    brand:{
        type:String,
        required:true
    },
    rating:{
        type:Number,
        required:true,
        default:0
    },
    numReviews:{
        type:Number,
        required:true,
        default:0
    },
    countInStock:{
        type:Number,
        required:true
    },
    sizes:{
        type:Array,
        required:true
    },
    colors:{
        type:Array,
        required:true
    },
    collectionName:{
        type:String,
        required:true
    },
    material:{
        type:String,
        required:true
    },
    gender:{
        type:String,
        required:true,
        enum:["men","women","kids"] 

    },
    images:{
        type:Array,
        required:true
    },
    altText:{
        type:String,
        
    },
    isFeatured:{
        type:Boolean,
        default:false
    },
    isPublished:{
        type:Boolean,
        default:false
    },

    tags:{
        type:Array,
        default:[]
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    metaTitle:{
        type:String,
        required:true
    },
    metaDescription:{
        type:String,
        required:true
    },
    metaKeywords:{
        type:String,
        required:true
    },
    dimensions:{
        length:{
            type:Number,
            required:true
        },
        width:{
            type:Number,
            required:true
        },
        height:{
            type:Number,
            required:true
        }
    },
    weight:{
        type:Number,
        required:true
    },
    // 3072-float vector from gemini-embedding-2, written by the pre-save hook
    // below and repaired by scripts/backfillEmbeddings.js. select:false keeps
    // it out of every query and JSON response unless a caller asks for it
    // explicitly (the chat route does).
    embedding:{
        type:[Number],
        select:false
    },

    
    
    
},{
    timestamps:true
});

// Every product that is created, or whose name, category or description
// changes, gets a fresh vector here, so the chat can find it as soon as it is
// saved. A product created straight into Mongo (a bulk import, the seeder) does
// not come through here; scripts/backfillEmbeddings.js covers that.
//
// A failing embedding call must never cost the admin the product: the real
// error is logged and the product is saved without a new vector.
productSchema.pre("save", async function () {
    if (!this.isNew && !embeddings.EMBEDDED_FIELDS.some(field => this.isModified(field))) {
        return;
    }
    try {
        this.embedding = await embeddings.embedText(embeddings.buildEmbeddingText(this));
    } catch (error) {
        console.error(
            `Embedding generation failed for product "${this.name}" (${this.sku}). Saving it without a new vector:`,
            error
        );
    }
});

const Product=mongoose.model("Product",productSchema);
module.exports=Product;