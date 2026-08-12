const cl = console.log;

const Commentform = document.getElementById('Commentform');
const name = document.getElementById('name');
const body = document.getElementById('body');
const email = document.getElementById('email');
const postId = document.getElementById('postId');
const addBtn = document.getElementById('addBtn');
const updBtn = document.getElementById('updBtn');
const Commentblock = document.getElementById('Commentblock');
const spinner = document.getElementById('spinner');


let BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

let comment_url = `${BASE_URL}/comments.json`

commentArr = []

function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
};


async function makeapiCall(method_name,api_url,body=null){
    spinner.classList.remove('d-none')
    try{
        let options = {
        method : method_name,
        body : body?JSON.stringify(body):null,
        headers : {
            'Content-Type':'application/json'
        }
    }
        let res = await fetch(api_url,options)
        if(res.ok){
            return res.json()
        }
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
};

function cratecomment(arr){
    let result = ''
    arr.forEach(c => {
        result+=`
        <div class="col-md-4 mb-2" id='${c.id}'>
					<div class="card h-100">
						<div class="card-header bg-warning text-black">
							<h3>${c.name}</h3>
						</div>

						<div class="card-body">
							<p>${c.body}</p>

                            <hr>

							<h6>${c.email}</h6>
						</div>

						<div class="card-footer  d-flex justify-content-between">
                            <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
                            <button onclick='ondelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
					</div>
				</div>
        `
    });
    Commentblock.innerHTML = result;
};


async function Getcomments(){
    try{
        let res = await makeapiCall('GET',comment_url)
        for (const key in res) {
            res[key].id = key
            commentArr.unshift(res[key])
        }
        cratecomment(commentArr);
    }
    catch(err){
        snackbar(err,'error')
    }
}
Getcomments();


async function oncommentAdd(eve){
    eve.preventDefault();

    let new_obj = {
        name : name.value,
        body : body.value,
        email : email.value,
        postId : postId.value
    }

    try{
        let res = await makeapiCall('POST',comment_url,new_obj)
        new_obj.id = res.name
        singlecommentcrt(new_obj)
        Commentform.reset();
        snackbar('New Commnet Add Successfully..','success')
    }
    catch(err){
        snackbar(err,'error')
    }
}


function singlecommentcrt(obj){
    let col = document.createElement('div')
    col.className = 'col-md-4 mb-2'
    col.id = obj.id;
    col.innerHTML = `
    <div class="card h-100">
						<div class="card-header bg-warning text-black">
							<h3>${obj.name}</h3>
						</div>

						<div class="card-body">
							<p>${obj.body}</p>

                            <hr>

							<h6>${obj.email}</h6>
						</div>

						<div class="card-footer  d-flex justify-content-between">
                            <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
                            <button onclick='ondelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
	</div>
    `
    Commentblock.prepend(col)
}

async function onEdit(ele){
    let edit_id = ele.closest('.col-md-4').id
    localStorage.setItem('edit_id',edit_id)

    let edit_url = `${BASE_URL}/comments/${edit_id}.json`

    try{
        let res = await makeapiCall('GET',edit_url)

        name.value = res.name;
        body.value = res.body;
        postId.value = res.postId;
        email.value = res.email

        Commentform.scrollIntoView({
            behavior:'smooth',
            block:'start'
        })

        addBtn.classList.add('d-none');
        updBtn.classList.remove('d-none')
    }
    catch(err){
        snackbar(err,'error')
    }
}

async function onupdate(){
    let update_id = localStorage.getItem('edit_id')

    let update_url = `${BASE_URL}/comments/${update_id}.json`

    let update_obj = {
        name : name.value,
        body : body.value,
        email : email.value,
        postId : postId.value
    }

    try{
        await makeapiCall('PATCH',update_url,update_obj)
        let col = document.getElementById(update_id)
        col.querySelector('.card-header h3').innerHTML = update_obj.name
        col.querySelector('.card-body p').innerText= update_obj.body
        col.querySelector('.card-body h6').innerText = update_obj.email

        col.scrollIntoView({
            behavior:'smooth',
            block:'center'
        })

        addBtn.classList.remove('d-none')
        updBtn.classList.add('d-none')
        Commentform.reset();
        localStorage.removeItem('edit_id');
        snackbar('COMMENT UPDATED SUCCESSFULLY','success')
    }
    catch(err){
        snackbar(err,'error')
    }
};

 
async function ondelete(eve){
    try{
        let getConfirm = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        })
        if(getConfirm.isConfirmed){
            let delete_id = eve.closest('.col-md-4').id

            let delete_url = `${BASE_URL}/comments/${delete_id}.json`

        
            await makeapiCall('DELETE',delete_url)
            eve.closest('.col-md-4').remove()
            snackbar('Comment Deleted','success')
        }
    }
    catch(err){
        snackbar(err,'error')
    }
}


Commentform.addEventListener('submit',oncommentAdd);
updBtn.addEventListener('click',onupdate);