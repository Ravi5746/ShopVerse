const verifyEmailTemplate=({name,verifyEmailurl})=>{
    return `
    <p> dear ${name}</p>
    <p> Thank you for registering ShopVerse.</p>
    <p>${verifyEmailurl}</p>
    <a href=${verifyEmailurl} style="color:white; background:blue;margin-top=10px"> verify email</a>
    `
}
export default verifyEmailTemplate