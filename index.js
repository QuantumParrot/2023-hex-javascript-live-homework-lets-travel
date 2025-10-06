/* get data */

let data = '';

const getProductList = () => {

    // Lv1: https://raw.githubusercontent.com/hexschool/js-training/main/travelAPI-lv1.json

    // Lv2: https://raw.githubusercontent.com/hexschool/js-training/main/travelApi.json

    axios.get('https://raw.githubusercontent.com/hexschool/js-training/main/travelApi.json')
    .then(res => {

        /* Lv1 */

        // data = res.data;

        /* Lv2 */

        data = res.data.data;
        renderProductList(data);

    })
    .catch(error => {

        console.error(error);

    })
    
};

/* render the list of products */

const productList = document.querySelector('#ticket-card-area');

const resultNum = document.querySelector('#search-result-text');

const notFound = document.querySelector('#not-found-area');

const renderProductList = (data) => {

    if (data.length) {

        productList.classList.remove('d-none');
        notFound.classList.add('d-none');

        let temp = '';

        data.forEach(item => {

            temp += /*html*/`
            <li class="ticket-card">
                <div class="ticket-card-img">
                    <a href="${item.imgUrl}" target="_blank">
                        <img src="${item.imgUrl}" alt="${item.name}">
                    </a>
                    <div class="ticket-card-region">${item.area}</div>
                    <div class="ticket-card-rank">${item.rate}</div>
                </div>
                <div class="ticket-card-content">
                    <div>
                        <h3><a href="${item.imgUrl}" target="_blank" class="ticket-card-name">${item.name}</a></h3>
                        <p class="ticket-card-description">${item.description}</p>
                    </div>
                    <div class="ticket-card-info">
                        <div class="ticket-card-num">
                            <p>
                                <span>
                                <i class="fas fa-exclamation-circle"></i>
                                </span>
                                剩下最後 <span id="ticket-card-num">${item.group}</span> 組
                            </p>
                        </div>
                        <p class="ticket-card-price">
                            TWD<span id="ticket-card-price">$${item.price}</span>
                        </p>
                    </div>
                </div>
            </li>
            `;

        });

        productList.innerHTML = temp;

    } else {
        
        productList.classList.add('d-none');
        notFound.classList.remove('d-none');
    
    }

    resultNum.innerHTML = `本次搜尋共 ${data.length} 筆資料`;
    
    renderChart(data);

};

const renderChart = (data = []) => {

    const columns = [];

    // 1.

    const chartData = Object.groupBy(data, ({ area }) => area);

    Object.keys(chartData).forEach(area => {

        // console.log(area);

        columns.push([area, chartData[area].length]);

    });

    // 2.

    // const chartData = {};

    // data.forEach(item => {

    //     if (!chartData[item.area]) {

    //     chartData[item.area] = 1;         

    //     } else { chartData[item.area] += 1; }

    // });

    // Object.keys(chartData).forEach(area => columns.push([area, chartData[area]]));

    const chart = c3.generate({

        bindto: '#chart',
        data: {
            columns,
            type: 'pie',
        },
        padding: { top: 50 },
    
    });
    
};

/* filter */

const filter = document.querySelector('#region-search');

filter.addEventListener('change', (e) => {

    // console.log(e.target.value);

    if (e.target.value) {

        const results = data.filter(item => item.area === e.target.value);
        renderProductList(results);

    } else { renderProductList(data); }
  
});

/* add */

const form = document.querySelector('#add-ticket-form');

const alertElements = [...form.querySelectorAll('[data-message]')];

const resetForm = () => {

    form.reset();
    alertElements.forEach(element => element.innerHTML = '');

}

form.addEventListener('submit', (e) => {

    e.preventDefault();

    //

    const name = e.target.querySelector('#ticket-name');
    const description = e.target.querySelector('#ticket-description');
    const image = e.target.querySelector('#ticket-image');

    const price = e.target.querySelector('#ticket-price');
    const group = e.target.querySelector('#ticket-num');

    const area = e.target.querySelector('#ticket-region');
    const rate = e.target.querySelector('#ticket-rate');
   
    const ticket = {

        imgUrl: image.value,
        rate: Number(rate.value),
        name: name.value,
        area: area.value,
        description: description.value,
        price: Number(price.value),
        group: Number(group.value),

    };

    const attributes = {

        name: '套票名稱', description: '套票描述',
        area: '景點地區', price: '套票金額', group: '套票組數',
        rate: '套票星級',

    };

    const presence = { allowEmpty: false, message: '必填' }

    const constraints = {
        
        name: { presence },

        description: {
        
            length: {
                
                minimum: 1, maximum: 100,
                tooShort: '不可空白', tooLong: '須控制在 %{count} 字以內',
            
            }
        
        },

        area: { presence },

        price: {

            numericality: {

                onlyInteger: true,
                greaterThanOrEqualTo: 0,

                notValid: '必填', notInteger: '須為整數', notGreaterThanOrEqualTo: '不可為負數',

            }

        },

        group: {

            numericality: {

                onlyInteger: true,
                greaterThan: 0,

                notValid: '必填', notInteger: '須為整數', notGreaterThan: '不可為零或負數'
                
            }

        },

        rate: {

            presence,
            numericality: {

                onlyInteger: true,
                greaterThan: 0, lessThanOrEqualTo: 10,

                notValid: '必填', notInteger: '須為整數', notGreaterThan: '不可為零或負數',
                notLessThanOrEqualTo: '須介於 1 ~ 10 之間',
                
            }

        }

    };
    
    const errors = validate(ticket, constraints);

    // console.log(errors);

    if (errors) {

        Object.keys(attributes)
        .forEach(key => {
    
            const target = alertElements.find(element => element.dataset.message === attributes[key]);
    
            if (errors[key]) {
    
                const alert = errors[key][0].replace(/(\w+\s)+/i, (value) => {
    
                    // value = value.toLowerCase().trim();
                    // return attributes[value];

                    return attributes[key];
            
                });
                
                target.innerHTML = /* html */`
                <i class="fas fa-exclamation-circle"></i>
                <span>${alert}</span>
                `
    
            } else { target.innerHTML = ''; }
    
        });

        return;

    }

    /* handle image */

    const imageValidator = {

        image: {
            
            presence,

            url: {

                schemes: ['https']
            
            },

            // format: {

            //     pattern: '\.(jpg|jpeg|png|gif|webp)$', flags: 'i'
            
            // },

        }

    }

    const imageError = validate({ image: image.value }, imageValidator);

    if (imageError) {
        
        ticket.imgUrl = `https://fakeimg.pl/343x180/?text=😎`
    
    }

    data.push({ id: data[data.length - 1].id + 1, ...ticket });

    alert('套票新增成功！');

    renderProductList(data);
    resetForm();

});

// initialization

(() => {

    getProductList();  

})();