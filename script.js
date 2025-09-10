// 3D Background with floating books
const canvas = document.getElementById("bgCanvas");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({canvas, alpha:true});
renderer.setSize(window.innerWidth, window.innerHeight);

// Add multiple floating books (box geometry)
const books = [];
const bookGeometry = new THREE.BoxGeometry(2,3,0.5);
const bookMaterial = new THREE.MeshStandardMaterial({color: 0xff6347});

for(let i=0; i<30; i++){
    const book = new THREE.Mesh(bookGeometry, bookMaterial.clone());
    book.position.set(
        (Math.random()-0.5)*50,
        (Math.random()-0.5)*50,
        (Math.random()-0.5)*50
    );
    book.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
    scene.add(book);
    books.push(book);
}

// Lighting
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(50,50,50);
scene.add(light);

camera.position.z = 50;

// Animate books floating
function animateBooks(){
    requestAnimationFrame(animateBooks);
    books.forEach(book => {
        book.rotation.x += 0.01;
        book.rotation.y += 0.01;
        book.position.y -= 0.02;
        if(book.position.y < -30) book.position.y = 30;
    });
    renderer.render(scene, camera);
}
animateBooks();

// Frontend PDF Q&A API call
document.getElementById("askBtn").addEventListener("click", async () => {
    const pdfFile = document.getElementById("pdfFile").files[0];
    const question = document.getElementById("question").value;

    if(!pdfFile || !question) {
        alert("Please select a PDF and type a question.");
        return;
    }

    const formData = new FormData();
    formData.append("pdf", pdfFile);
    formData.append("question", question);

    const answerDiv = document.getElementById("answer");
    answerDiv.innerText = "Processing...";

    try {
        const response = await fetch("http://127.0.0.1:5000/api/ask", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if(data.answer) {
            answerDiv.innerText = data.answer;
        } else {
            answerDiv.innerText = "Error: " + data.error;
        }
    } catch(err) {
        answerDiv.innerText = "Error connecting to API";
    }
});
