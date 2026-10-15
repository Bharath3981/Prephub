
function payOrder(amount) {
    return new Promise(function(resolve, reject) {
        setTimeout(() => {
            if (amount > 100) {
                reject("Amount exceeds limit");
            } else {
                resolve("Payment successful");
            }
        }, 1000);
    });
}

// payOrder(10).then((message) => {
//     console.info(message); // Payment successful
// }).catch((error) => {
//     console.error(error);
// }).finally(() => {
//     console.info("Payment process completed");
// });

// payOrder(14).then((message) => {
//     console.info(message);
// }, (error) => {
//     console.error(error); // Amount exceeds limit
// }).finally(() => {
//     console.info("Payment process completed");
// });

//Promise Chaining

payOrder(10).then(function getOrders(message) {
    console.info(message); // Payment successful
    // setTimeout(() => {
    //     console.info("Order placed successfully");
    // }, 1000);
    return [123,456,789];
}).then(function getTotal(orders) {
    console.info("Total orders:", orders);
    return orders.reduce(function(acc, curr) {
        return acc + curr;
    }, 0);
}).then(function validateTotal(total) {
    
    console.info("Total is valid:", total);
}).finally(function finallyBlock() {
    console.info("Payment process completed");
});
