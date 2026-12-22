import { supabase } from "@/integrations/supabase/client";
import { products } from "@/data/products";

export const seedProducts = async () => {
  try {
    // Check if products already exist
    const { data: existingProducts } = await supabase
      .from("products")
      .select("id")
      .limit(1);

    if (existingProducts && existingProducts.length > 0) {
      console.log("Products already seeded");
      return;
    }

    // Insert products
    const productsToInsert = products.map((product) => ({
      name: product.name,
      slug: product.slug,
      category: product.category,
      type: product.type || null,
      price: product.price,
      original_price: product.originalPrice || null,
      description: product.description,
      warranty: product.warranty,
      sizes: product.sizes,
      features: product.features,
      benefits: product.benefits,
      in_stock: product.inStock,
      rating: product.rating,
      reviews_count: product.reviews,
      images: product.images || [product.image],
    }));

    const { error, data: insertedProducts } = await supabase
      .from("products")
      .insert(productsToInsert)
      .select();

    if (error) throw error;

    // Add sample product sizes with different prices for each product
    if (insertedProducts && insertedProducts.length > 0) {
      const productSizes = [];

      for (const product of insertedProducts) {
        // Sample sizes for mattresses
        if (product.category === "Mattresses") {
          // Single size variations (36x72 inches) - 6 thickness options
          productSizes.push(
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.58, original_price: product.original_price ? product.original_price * 0.58 : null, thickness_inches: 4, in_stock: true },
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.62, original_price: product.original_price ? product.original_price * 0.62 : null, thickness_inches: 5, in_stock: true },
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.66, original_price: product.original_price ? product.original_price * 0.66 : null, thickness_inches: 6, in_stock: true },
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.69, original_price: product.original_price ? product.original_price * 0.69 : null, thickness_inches: 7, in_stock: true },
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.72, original_price: product.original_price ? product.original_price * 0.72 : null, thickness_inches: 8, in_stock: true },
            { product_id: product.id, size_name: "Single (36x72 inches)", price: product.price * 0.76, original_price: product.original_price ? product.original_price * 0.76 : null, thickness_inches: 10, in_stock: true },
            
            // Double size variations (48x72 inches) - 6 thickness options
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.73, original_price: product.original_price ? product.original_price * 0.73 : null, thickness_inches: 4, in_stock: true },
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.77, original_price: product.original_price ? product.original_price * 0.77 : null, thickness_inches: 5, in_stock: true },
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.82, original_price: product.original_price ? product.original_price * 0.82 : null, thickness_inches: 6, in_stock: true },
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.85, original_price: product.original_price ? product.original_price * 0.85 : null, thickness_inches: 7, in_stock: true },
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.88, original_price: product.original_price ? product.original_price * 0.88 : null, thickness_inches: 8, in_stock: true },
            { product_id: product.id, size_name: "Double (48x72 inches)", price: product.price * 0.93, original_price: product.original_price ? product.original_price * 0.93 : null, thickness_inches: 10, in_stock: true },
            
            // Queen size variations (60x78 inches) - 6 thickness options
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price * 0.85, original_price: product.original_price ? product.original_price * 0.85 : null, thickness_inches: 4, in_stock: true },
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price * 0.88, original_price: product.original_price ? product.original_price * 0.88 : null, thickness_inches: 5, in_stock: true },
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price * 0.92, original_price: product.original_price ? product.original_price * 0.92 : null, thickness_inches: 6, in_stock: true },
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price * 0.96, original_price: product.original_price ? product.original_price * 0.96 : null, thickness_inches: 7, in_stock: true },
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price, original_price: product.original_price, thickness_inches: 8, in_stock: true },
            { product_id: product.id, size_name: "Queen (60x78 inches)", price: product.price * 1.05, original_price: product.original_price ? product.original_price * 1.05 : null, thickness_inches: 10, in_stock: true },
            
            // King size variations (72x78 inches) - 6 thickness options
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.08, original_price: product.original_price ? product.original_price * 1.08 : null, thickness_inches: 4, in_stock: true },
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.12, original_price: product.original_price ? product.original_price * 1.12 : null, thickness_inches: 5, in_stock: true },
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.15, original_price: product.original_price ? product.original_price * 1.15 : null, thickness_inches: 6, in_stock: true },
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.18, original_price: product.original_price ? product.original_price * 1.18 : null, thickness_inches: 7, in_stock: true },
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.22, original_price: product.original_price ? product.original_price * 1.22 : null, thickness_inches: 8, in_stock: true },
            { product_id: product.id, size_name: "King (72x78 inches)", price: product.price * 1.28, original_price: product.original_price ? product.original_price * 1.28 : null, thickness_inches: 10, in_stock: true },
            
            // Super King size variations (78x80 inches) - 6 thickness options
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.25, original_price: product.original_price ? product.original_price * 1.25 : null, thickness_inches: 4, in_stock: true },
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.30, original_price: product.original_price ? product.original_price * 1.30 : null, thickness_inches: 5, in_stock: true },
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.35, original_price: product.original_price ? product.original_price * 1.35 : null, thickness_inches: 6, in_stock: true },
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.38, original_price: product.original_price ? product.original_price * 1.38 : null, thickness_inches: 7, in_stock: true },
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.42, original_price: product.original_price ? product.original_price * 1.42 : null, thickness_inches: 8, in_stock: true },
            { product_id: product.id, size_name: "Super King (78x80 inches)", price: product.price * 1.50, original_price: product.original_price ? product.original_price * 1.50 : null, thickness_inches: 10, in_stock: true }
          );

          // Add custom size pricing
          await supabase.from("custom_size_pricing").insert({
            product_id: product.id,
            price_per_square_inch: 2.5,
            thickness_base_price: 500,
            thickness_multiplier: 100,
            min_width_inches: 30,
            max_width_inches: 80,
            min_length_inches: 60,
            max_length_inches: 96,
            min_thickness_inches: 4,
            max_thickness_inches: 10,
          });
        }
      }

      if (productSizes.length > 0) {
        const { error: sizesError } = await supabase
          .from("product_sizes")
          .insert(productSizes);

        if (sizesError) {
          console.error("Error seeding product sizes:", sizesError);
        } else {
          console.log("Product sizes seeded successfully!");
        }
      }
    }

    console.log("Products seeded successfully!");
  } catch (error) {
    console.error("Error seeding products:", error);
  }
};