// Cấu hình bản đồ
let config = {
    minZoom: 7,
    maxZoom: 18,
};

// Độ phóng đại khi bản đồ được mở
const zoom = 18;

// Tọa độ Trường
const lat = 10.796501883372228;
const lng = 106.66680416611385;

// Khởi tạo bản đồ
const map = L.map("map", config).setView([lat, lng], zoom);
map.attributionControl.setPrefix(false);

// Được dùng để tải và trình các layer trên bản đồ
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="#">LT GIS</a> cơ bản',
}).addTo(map);

// tạo 1 marker
// L.marker([lat, lng]).addTo(map).bindPopup("Đại học Tài nguyên và Môi trường TP.HCM");

// map.on("click", function (e) {
//     alert(e.latlng);
// });

// tạo nhiều macker
let points = [
    [10.79627784233827, 106.66692171944823, "Cỏ Tea House & Coffee"],
    [10.79607043221434, 106.66743285212939, "Coi Xưa Cafe"],
    [10.79570325689937, 106.66683504293746, "BINISUN COFFEE & TEA"],
    [10.795117136725134, 106.66643199662028, "Sung Cà Phê"],
];

// for (let i = 0; i < points.length; i++) {
//     const [lat, lng, popupText] = points[i];
//     marker = new L.marker([lat, lng]).bindPopup(popupText).addTo(map);
// }

// macker kéo thả
// for (let i = 0; i < points.length; i++) {  
//     const lat = points[i][0];  
//     const lng = points[i][1];  
//     const popupText = points[i][2];  

//     // Thêm maker đến bản đồ  
//     // Mở maker có thể kéo thả  
//     const marker = new L.marker([lat, lng], {  
//         draggable: true,  
//         autoPan: true,  
//     })  
//     .bindPopup(popupText)  
//     .addTo(map);  

//     // Kéo thả maker  
//     marker.on("dragend", function (e) {  
//         const markerPlace = document.querySelector(".marker-position");  
//         markerPlace.textContent = `${marker.getLatLng().lat}, ${  
//             marker.getLatLng().lng  
//         }`;  
//     });  
// }

// 5. Điều khiển các maker trên bản đồ như ẩn hiện maker

let pointsNhaHang = [  
    [10.795758354624918, 106.66710806866287, "Hương Cau 2"],  
    [10.7956758258198, 106.66528584136513, "Lẩu dê Trí Ký"],  
    [10.7959675886542335, 106.66524589402335, "Phở Phú Vương"],  
    [10.79634978620388, 106.66526038203828, "Nhà hàng Quá Ngon"],  
    [10.7958786358897041, 106.6651385897041, "Bánh mì Nhà Lửa"],  
    [10.7963255414780176, 106.6649874810176, "Wualo"],  
    [10.796253287491176, 106.664842134812, "King BBQ Lê Văn Sỹ"],  
    [10.7966254879421, 106.66421318621, "Orifood BBQ & Hotpot Lê Văn Sỹ"],  
];  
const pointsCafe = [
    [10.796277842333827, 106.66692171944823, "CỒ Tea House & Coffee"],
    [10.79607043221434, 106.6674328521939, "Coi Xua Cafe"],
    [10.795703256899937, 106.66683504293746, "BINISUN COFFEE & TEA"],
    [10.795117136725134, 106.66643199662028, "Sung Cà Phê"],
    ];
    
// Sử dụng `LayerGroup` để thực hiện  
const pA = new L.FeatureGroup();
const pB = new L.FeatureGroup();  
const allMarkers = new L.FeatureGroup();  

// Thêm marker đến layer pointsCafe  
for (let i = 0; i < pointsCafe.length; i++) {  
    marker = L.marker([pointsCafe[i][0], pointsCafe[i][1]]).bindPopup(pointsCafe[i][2]);  
    pA.addLayer(marker);  
}  

// Thêm marker đến layer pointsNhaHang  
for (let i = 0; i < pointsNhaHang.length; i++) {  
    marker = L.marker([pointsNhaHang[i][0], pointsNhaHang[i][1]]).bindPopup(pointsNhaHang[i][2]);  
    pB.addLayer(marker);  
}
const overlayMaps = {  
    "Cà phê": pA,  
    "Nhà hàng/quán ăn": pB,  
};  

map.on("layeradd layerremove", function () {  
    // Tạo các đường biên rỗng  
    let bounds = new L.LatLngBounds();  
    // Lặp lại các layer của bản đồ  
    map.eachLayer(function (layer) {  
        // Kiểm tra xem lớp có phải là FeatureGroup không  
        if (layer instanceof L.FeatureGroup) {  
            // Mở rộng đường biên với bounds của group  
            bounds.extend(layer.getBounds());  
        }  
    });  
    // Kiểm tra xem các đường biên có hợp lệ không  
    if (bounds.isValid()) {  
        map.flyToBounds(bounds);  
    }  
});  

L.Control.CustomButtons = L.Control.Layers.extend({  
    onAdd: function () {  
        this._initLayout();  
        this._addMarker();  
        this._removeMarker();  
        this._update();  
        return this._container;  
    },  

    _addMarker: function () {  
        this.createButton("Thêm", "add-button");  
    },  

    _removeMarker: function () {  
        this.createButton("Xóa", "remove-button");  
    },  

    createButton: function (type, className) {  
        const elements = this._container.getElementsByClassName(  
            "leaflet-control-layers-list"  
        );  
        const button = L.DomUtil.create(  
            "button",  
            `btn-markers ${className}`,  
            elements[0]  
        );  
        button.textContent = `${type} markers`;  

        L.DomEvent.on(button, "click", function (e) {  
            const checkbox = document.querySelectorAll(  
                ".leaflet-control-layers-overlays input[type=checkbox]"  
            );  

            // Remove/add all layers from map when clicking on button  
            [].slice.call(checkbox).map((el) => {  
                el.checked = type === "Thêm" ? true : false;  
                el.click();  
            });  
        });  
    },  
});  

new L.Control.CustomButtons(null, overlayMaps, { collapsed: false }).addTo(map);