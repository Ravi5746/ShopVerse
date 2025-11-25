export const pricewithDiscount=(price,dis=1)=>{
    // if(dis==0){
    //     dis=1;
    // }
    const discountAmount=Math.ceil((Number(price)*Number(dis))/100)
    const actualPrice= Number(price)-Number(discountAmount)
    return actualPrice

}