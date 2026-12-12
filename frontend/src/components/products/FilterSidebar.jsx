import React, { useEffect, useState } from 'react'
import { useNavigate ,useSearchParams } from 'react-router-dom'

const MAX_PRICE = 10000;

const FilterSidebar = () => {

const navigate = useNavigate();
const [searchParams,setSearchParams] = useSearchParams();

const [filters,setFilters] = useState(
    {
        category:"",
        gender:"",
        color:"",
        size:[],
        material:[],
        brand:[],
        minPrice:0,
        maxPrice:MAX_PRICE
    }
);

const [priceRange,setPriceRange] = useState([0,MAX_PRICE]);
const categories = ["Top Wear","Bottom Wear"];

const colors = [
  "Red",
  "Blue",
  "Black",
  "Green",
  "Yellow","Gray",
  "White",
  "Pink",
  "Beige","Navy"
]

const sizes = ["XS","S","M","L","XL","XXL"];
const materials = ["Cotton","Polyester","Wool","Silk","Denim","Leather","Viscose","Fleece"];
const gender = ["Men","Women"];
const brands = [
  "Urban Threads",
  "Modern Fit",
  "Street Style",
  "Beach Breeze",
  "Fashionista",
  "ChickStyle"
];

useEffect(()=>
{
  const params = Object.fromEntries([...searchParams])

  setFilters({
  category:params.category || "",
  gender:params.gender || "",
  color:params.color || "",
  size:params.size ? params.size.split(",") : [],
  material:params.material ? params.material.split(",") : [],
  brand:params.brand ? params.brand.split(",") : [],
  minPrice:params.minPrice ? Number(params.minPrice) : 0,
  maxPrice:params.maxPrice ? Number(params.maxPrice) : MAX_PRICE
  })
  setPriceRange([
    params.minPrice ? Number(params.minPrice) : 0,
    params.maxPrice ? Number(params.maxPrice) : MAX_PRICE
  ])
},[searchParams])

  const handleFilterChange = (e) =>{
    const { name,value,checked,type } = e.target;
    let newFilters = {...filters};

    if(type === "checkbox")
    {
      if(checked)
      {
        newFilters[name ] = [...(newFilters[name]||[]),value];
      }
      else{
        newFilters[name ] = newFilters[name ].filter((item)=>item!==value);
      }
    }
    else
    {
      newFilters[name] = value;
    }
    setFilters(newFilters );
    updateURLParams(newFilters);
  }

  const updateURLParams = (newFilters)=>
  {
    const params = new URLSearchParams();

    Object.keys(newFilters).forEach((key)=>{
      if(Array.isArray(newFilters[key])) {
        if(newFilters[key].length>0) {
          params.append(key,newFilters[key].join(","));
        }
      } else if (key === "minPrice") {
        if (Number(newFilters[key]) > 0) {
          params.append(key, newFilters[key]);
        }
      } else if (key === "maxPrice") {
        if (Number(newFilters[key]) < MAX_PRICE) {
          params.append(key, newFilters[key]);
        }
      } else if(newFilters[key]!==""){
        params.append(key,newFilters[key]);
      }
    });
    setSearchParams(params);
    navigate(`?${params.toString()}`);
  }

  const handlePriceRange = (e)=>
  {
    const newPrice = e.target.value;
    setPriceRange([0,newPrice]);
    const newFilters = {...filters,minPrice:0,maxPrice:newPrice};
    setFilters(newFilters);
    updateURLParams(newFilters);
  }

  return (
    <div className='p-4' >
      <div className='flex items-center justify-between mb-4'>
        <h3 className='text-xl font-medium text-gray-800'>Filter</h3>
        <button
          type="button"
          onClick={() => {
            const reset = {
              category: "",
              gender: "",
              color: "",
              size: [],
              material: [],
              brand: [],
              minPrice: 0,
              maxPrice: MAX_PRICE
            };
            setFilters(reset);
            setPriceRange([0, MAX_PRICE]);
            setSearchParams({});
          }}
          className='text-xs text-blue-600 hover:underline cursor-pointer'
        >
          Clear All
        </button>
      </div>
      
      <div className='mb-6' >
        <label className='block text-gray-600 font-medium mb-2'>Category:</label>
        {categories.map((category,index)=>(

          <div key={index} className='flex items-center mb-1' >
            <input type="radio" name='category'
            value={category}
            onChange={handleFilterChange}
            checked={filters.category === category}
            className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300' />

            <span className='text-gray-700' >{category}</span>
          </div>

        ))}
      </div>

      <div className='mb-6' >
        <label className='block text-gray-600 font-medium mb-2'>Gender:</label>
        {gender.map((gender,index)=>(

          <div key={index} className='flex items-center mb-1' >
            <input type="radio" name='gender'
            value={gender}
            onChange={handleFilterChange}
            checked={filters.gender === gender}
            className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300' />

            <span className='text-gray-700' >{gender}</span>
          </div>

        ))}
      </div>

      <div className='mb-6'>
        <label className='block text-gray-600 font-medium mb-2' >Colour:</label>
        <div className='flex flex-wrap gap-2' >
          {colors.map((color)=>
          (
            <button key={color}
            name='color'
            className={`w-8 h-8 rounded-full border border-gray-300 cursor-pointer transition hover:scale-105 ${filters.color === color?"ring-2 ring-blue-500":""} `} 
            value={color}
            onClick={handleFilterChange}
            style={{backgroundColor:color}}></button>
          ))}

        </div>
      </div>


      <div className='mb-6' >
        <label className='block text-gray-600 font-medium mb-2' >Size:</label>
          {sizes.map((size)=>(
            <div key={size} className='flex items-center mb-1' >
              <input type="checkbox" name='size' 
              value={size}
              onChange={handleFilterChange}
              checked={filters.size.includes(size)}
              className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300' />
              <span className='text-gray-700' >{size}</span>
            </div>
          ))}
      </div>

      <div className='mb-6' >
        <label className='block text-gray-600 font-medium mb-2' >Material:</label>
          {materials.map((material)=>(
            <div key={material} className='flex items-center mb-1' >
              <input type="checkbox" name='material'
              value={material}
              onChange={handleFilterChange}
              checked={filters.material.includes(material)}
              className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300' />
              <span className='text-gray-700' >{material}</span>
            </div>
          ))}
      </div>

      <div className='mb-6' >
        <label className='block text-gray-600 font-medium mb-2' >Brands:</label>
          {brands.map((brand)=>(
            <div key={brand} className='flex items-center mb-1' >
              <input type="checkbox" name='brand' 
              value={brand}
              onChange={handleFilterChange}
              checked={filters.brand.includes(brand)}
              className='mr-2 h-4 w-4 text-blue-500 focus:ring-blue-400 border-gray-300' />
              <span className='text-gray-700' >{brand}</span>
            </div>
          ))}
      </div>

      <div>
        <label>Price Range</label>
        <input type="range" name='priceRange' min={0}
        max={MAX_PRICE}
        step={100}
        value={priceRange[1]}
        onChange={(e)=>handlePriceRange(e)}
        className='w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer'
        />
        <div className='flex justify-between text-gray-600' >
          <span>₹0</span>
          <span>₹{priceRange[1].toLocaleString("en-IN")}</span>
        </div>
      </div>
    </div>
  )
}

export default FilterSidebar