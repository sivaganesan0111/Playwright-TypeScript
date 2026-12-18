export const fashionShirtData = {
    testCaseId: 'TC_FLIPKART_FASHION_SHIRT_001',
    url: 'https://www.flipkart.com/',

    category: 'Fashion',
    // Flipkart labels the "Shirts & Tees" tile on the Fashion page as "Shirts,tees"
    subCategory: 'Shirts,tees',
    subCategoryUrlPattern: /\/clothing-and-accessories\/topwear\//,

    genderFilter: 'Gender',
    genderOption: 'Men',
    // Applied gender filter as it appears in the listing URL: facets.ideal_for[]=Men
    genderFilterUrlPattern: /facets\.ideal_for%255B%255D%3DMen/,

    productTitle: 'Men Regular Fit Solid Spread Collar Casual Shirt',
    // How many result pages to search for the product before failing
    maxResultPages: 5,

    size: 'XL'
};
