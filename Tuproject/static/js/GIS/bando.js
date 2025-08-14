// Chờ tài liệu HTML tải xong mới chạy
document.addEventListener("DOMContentLoaded", function () {
  // Kiểm tra Leaflet đã được tải chưa
  if (typeof L === "undefined") {
    console.error("Leaflet chưa được tải. Kiểm tra lại đường dẫn leaflet.js");
    return;
  }

  // Khởi tạo bản đồ tại vị trí trung tâm (HCM)
  const map = L.map("map").setView([10.7967270516603, 106.66679666734598], 12);

  // Thêm layer nền
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  const esriImagery = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri",
    }
  );

  // Lựa chọn layer nền
  const baseMaps = {
    OpenStreetMap: osm,
    "Esri World Imagery": esriImagery,
  };
  L.control.layers(baseMaps, {}).addTo(map);

  // Biểu tượng marker đỏ
  const myIcon = L.icon({
    iconUrl: "/static/assets/img/redMarker.png",
    iconSize: [30, 45],
  });
  const taxiIcon = L.icon({
    iconUrl: '/static/assets/img/xemay.png',
    iconSize: [40, 40]
});

  // Các biến toàn cục
  let currentMarker = null;
  let currentCircle = null;
  let routeControl = null;
  let isLocationShown = false;
  let attractionMarkers = [];
  let reviewsData = {};
  let currentPlace = null;
  let attractions = [];

  // Gán các thẻ HTML cần dùng
  const searchInput = document.getElementById("search");
  const suggestBtn = document.getElementById("suggest-btn");
  const locateBtn = document.getElementById("locate-btn");
  const clearBtn = document.getElementById("clear-btn");
  const routeBtn = document.getElementById("route-btn");
  const sidebar = document.getElementById("sidebar");
  const sidebarTitle = document.getElementById("sidebar-title");
  const reviewList = document.getElementById("review-list");
  const reviewForm = document.getElementById("review-form");
  const reviewInput = document.getElementById("review-input");
  const addReviewBtn = document.getElementById("add-review-btn");
  const reviewsSection = document.getElementById("reviewsSection");

  // Hàm tải danh sách điểm tham quan từ file JSON
  function loadAttractions() {
    fetch("/static/assets/data/tour.json")
      .then((response) => {
        if (!response.ok) throw new Error("Không thể load file tour.json");
        return response.json();
      })
      .then((data) => {
        attractions = data;
        addAttractionMarkers();
      })
      .catch((error) => {
        console.error("Lỗi:", error);
      });
  }

  // Hàm vẽ marker điểm tham quan
  function addAttractionMarkers() {
    attractionMarkers.forEach((marker) => map.removeLayer(marker));
    attractionMarkers = [];

    attractions.forEach((point) => {
      const marker = L.marker([point.lat, point.lng], { icon: myIcon }).addTo(
        map
      );
      marker.bindPopup(`<b>${point.name}</b>`);
      marker.on("click", () => openSidebar(point));
      attractionMarkers.push(marker);
    });
  }

  // Hàm mở sidebar chi tiết
  function openSidebar(place) {
    sidebar.style.display = "block";
    sidebarTitle.innerText = place.name;
    currentPlace = place;
    loadReviews(place.name);
  }

  // Hàm tải review địa điểm
  function loadReviews(placeName) {
    reviewList.innerHTML = "";
    const reviews = reviewsData[placeName] || [];

    reviews.forEach((rev, index) => {
      const li = document.createElement("li");
      li.textContent = rev;

      const delBtn = document.createElement("button");
      delBtn.textContent = "Xóa";
      delBtn.style.marginLeft = "10px";
      delBtn.onclick = () => deleteReview(placeName, index);

      li.appendChild(delBtn);
      reviewList.appendChild(li);
    });
  }

  // Hàm xóa review
  function deleteReview(placeName, reviewIndex) {
    if (!reviewsData[placeName]) return;
    reviewsData[placeName].splice(reviewIndex, 1);
    loadReviews(placeName);
  }

  // Sự kiện gửi review mới
  reviewForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const content = reviewInput.value.trim();
    if (!content || !currentPlace) return;

    if (!reviewsData[currentPlace.name]) {
      reviewsData[currentPlace.name] = [];
    }
    reviewsData[currentPlace.name].push(content);
    reviewInput.value = "";
    loadReviews(currentPlace.name);
  });

  // Sự kiện tìm kiếm địa điểm
  searchInput.addEventListener("input", function () {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    const results = attractions.filter((place) =>
      place.name.toLowerCase().includes(query)
    );

    if (results.length > 0) {
      const firstResult = results[0];
      map.setView([firstResult.lat, firstResult.lng], 16);
      L.popup()
        .setLatLng([firstResult.lat, firstResult.lng])
        .setContent(`<b>${firstResult.name}</b>`)
        .openOn(map);
      openSidebar(firstResult);
    } else {
      alert("Không tìm thấy địa điểm phù hợp!");
    }
  });

  // Sự kiện gợi ý địa điểm gần vị trí người dùng
  suggestBtn.addEventListener("click", function () {
    if (!navigator.geolocation) {
      alert("Trình duyệt không hỗ trợ định vị.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      function (position) {
        const { latitude, longitude } = position.coords;
        map.setView([latitude, longitude], 14);
        addAttractionMarkers();
      },
      function (error) {
        alert("Không thể lấy vị trí: " + error.message);
      }
    );
  });

  // Sự kiện lấy vị trí hiện tại
  locateBtn.addEventListener("click", function () {
    if (isLocationShown) {
      if (currentMarker) map.removeLayer(currentMarker);
      if (currentCircle) map.removeLayer(currentCircle);
      document.querySelector(".marker-position").innerHTML = "";
      isLocationShown = false;
    } else {
      if (!navigator.geolocation) {
        alert("Trình duyệt không hỗ trợ định vị.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (position) {
          const { latitude, longitude, accuracy } = position.coords;

          if (currentMarker) map.removeLayer(currentMarker);
          if (currentCircle) map.removeLayer(currentCircle);

          currentMarker = L.marker([latitude, longitude])
            .addTo(map)
            .bindPopup(
              `Bạn đang ở đây<br>Lat: ${latitude.toFixed(
                6
              )}<br>Lng: ${longitude.toFixed(6)}`
            )
            .openPopup();

          currentCircle = L.circle([latitude, longitude], {
            radius: Math.min(accuracy / 2, 100),
            color: "blue",
            fillColor: "blue",
            fillOpacity: 0.2,
            weight: 1,
          }).addTo(map);

          map.setView([latitude, longitude], 15);
          addAttractionMarkers();
          document.querySelector(
            ".marker-position"
          ).innerHTML = `Tọa độ hiện tại: (${latitude.toFixed(
            6
          )}, ${longitude.toFixed(6)})`;
          isLocationShown = true;
        },
        function (error) {
          alert("Không thể lấy vị trí: " + error.message);
        }
      );
    }
  });

  // Sự kiện xóa dữ liệu bản đồ
  clearBtn.addEventListener("click", function () {
    if (currentMarker) map.removeLayer(currentMarker);
    if (currentCircle) map.removeLayer(currentCircle);
    if (routeControl) map.removeControl(routeControl);

    attractionMarkers.forEach((marker) => map.removeLayer(marker));
    attractionMarkers = [];

    document.querySelector(".marker-position").innerHTML = "";
    sidebar.style.display = "none";
    isLocationShown = false;
  });

  // Sự kiện tìm đường tới địa điểm gần nhất
  routeBtn.addEventListener("click", function () {
    if (!currentMarker) {
      alert("Bạn cần lấy vị trí trước!");
      return;
    }

    const userLatLng = currentMarker.getLatLng();
    const nearest = attractions
      .map((p) => ({
        ...p,
        dist: Math.hypot(userLatLng.lat - p.lat, userLatLng.lng - p.lng),
      }))
      .sort((a, b) => a.dist - b.dist)[0];

    if (routeControl) map.removeControl(routeControl);

    routeControl = L.Routing.control({
      waypoints: [
        L.latLng(userLatLng.lat, userLatLng.lng),
        L.latLng(nearest.lat, nearest.lng),
      ],
      routeWhileDragging: true,
      language: "vi",
      createMarker: () => null,
    }).addTo(map);
  });

  

  // Load dữ liệu điểm tham quan
  loadAttractions();
});
