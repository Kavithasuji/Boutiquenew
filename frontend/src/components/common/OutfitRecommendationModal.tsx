// import { addToCart } from "../services/cart.service";
// import addToCart from "../../services/cart.service"
import toast from "react-hot-toast";
import { addToCart } from "../../services/cart.service";

interface Props {
  open: boolean;
  products: any[];
  onClose: () => void;
}

export default function OutfitRecommendationModal({
  open,
  products,
  onClose,
}: Props) {
  if (!open) return null;

  const handleAdd = async (product: any) => {
    try {
      await addToCart({
        variantId: product.variantId,
        quantity: 1,
      });

      toast.success("Added to cart");
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">

<div
  className="
    w-[900px]
    max-h-[90vh]
    overflow-y-auto
    rounded-3xl
    bg-[#181818]
    p-8
  "
>
        <h2 className="text-3xl text-white">
          Complete Your Look
        </h2>

        <p className="mb-8 text-gray-400">
          Customers also bought
        </p>

        <div className="grid grid-cols-3 gap-6">

          {products.map((item) => (

            <div
              key={item.id}
              className="rounded-2xl border border-white/10 p-4"
            >

              <img
                src={item.image}
                className="h-60 w-full rounded-xl object-cover"
              />

              <h3 className="mt-3 text-white">
                {item.name}
              </h3>

              <p className="text-[#d72638]">
                ₹{item.discountPrice ?? item.price}
              </p>

              <button
                onClick={() => handleAdd(item)}
                className="mt-4 w-full rounded-full bg-[#d72638] py-2 text-white"
              >
                Add To Cart
              </button>

            </div>

          ))}

        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full rounded-full border border-white/10 py-3 text-white"
        >
          Skip & Go To Cart
        </button>

      </div>

    </div>
  );
}