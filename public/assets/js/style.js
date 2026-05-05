// -- login Password show/hide -- //

let actualLoginPassword = ""; // Stores the actual password for 'Login Password'
let actualCreatePassword = ""; // Stores the actual password for 'Create Password'
let actualReEnterPassword = ""; // Stores the actual password for 'ReEnter Password'
let actualOldPassword = "";   // Stores the actual password for 'Old Password'
let actualNewPassword = "";   // Stores the actual password for 'New Password'
let actualConfirmPassword = ""; // Stores the actual password for 'Confirm Password'

// Login Password Masking --(login password)
function maskPassword() {
    const passwordField = document.getElementById("loginPassword");
    const input = passwordField.value;
  
    if (input.length > actualLoginPassword.length) {
        actualLoginPassword += input[input.length - 1];
    } else if (input.length < actualLoginPassword.length) {
        actualLoginPassword = actualLoginPassword.slice(0, input.length);
    }
  
    passwordField.value = "*".repeat(actualLoginPassword.length);
}
  
function showpsw() {
    const passwordField = document.getElementById("loginPassword");
    const eyeIcon = document.getElementById("eyeLogin");
  
    if (passwordField.value.includes("*")) {
        passwordField.value = actualLoginPassword;
        eyeIcon.classList.remove("fa-eye-slash");
        eyeIcon.classList.add("fa-eye");
    } else {
        passwordField.value = "*".repeat(actualLoginPassword.length);
        eyeIcon.classList.remove("fa-eye");
        eyeIcon.classList.add("fa-eye-slash");
    }
}

// Create signup Password Masking --(signup password)
function maskcreatePassword() {
    const passwordField = document.getElementById("createPassword");
    const input = passwordField.value;
  
    if (input.length > actualCreatePassword.length) {
        actualCreatePassword += input[input.length - 1];
    } else if (input.length < actualCreatePassword.length) {
        actualCreatePassword = actualCreatePassword.slice(0, input.length);
    }
  
    passwordField.value = "*".repeat(actualCreatePassword.length);
}
  
function showpcreatepsw() {
    const passwordField = document.getElementById("createPassword");
    const eyeIcon = document.getElementById("eyeCreate");
  
    if (passwordField.value.includes("*")) {
        passwordField.value = actualCreatePassword;
        eyeIcon.classList.remove("fa-eye-slash");
        eyeIcon.classList.add("fa-eye");
    } else {
        passwordField.value = "*".repeat(actualCreatePassword.length);
        eyeIcon.classList.remove("fa-eye");
        eyeIcon.classList.add("fa-eye-slash");
    }
}

// Re-Enter signup Password Masking --(signup password)
function maskreEnterPassword() {
    const passwordField = document.getElementById("reEnterPassword");
    const input = passwordField.value;
  
    if (input.length > actualReEnterPassword.length) {
        actualReEnterPassword += input[input.length - 1];
    } else if (input.length < actualReEnterPassword.length) {
        actualReEnterPassword = actualReEnterPassword.slice(0, input.length);
    }
  
    passwordField.value = "*".repeat(actualReEnterPassword.length);
}
  
function showreenterpsw() {
    const passwordField = document.getElementById("reEnterPassword");
    const eyeIcon = document.getElementById("eyeReenter");
  
    if (passwordField.value.includes("*")) {
        passwordField.value = actualReEnterPassword;
        eyeIcon.classList.remove("fa-eye-slash");
        eyeIcon.classList.add("fa-eye");
    } else {
        passwordField.value = "*".repeat(actualReEnterPassword.length);
        eyeIcon.classList.remove("fa-eye");
        eyeIcon.classList.add("fa-eye-slash");
    }
}

// old Password Masking --(change password)
function maskOldPassword() {
  const passwordField = document.getElementById("oldPassword");
  const input = passwordField.value;

  if (input.length > actualOldPassword.length) {
      actualOldPassword += input[input.length - 1];
  } else if (input.length < actualOldPassword.length) {
      actualOldPassword = actualOldPassword.slice(0, input.length);
  }

  passwordField.value = "*".repeat(actualOldPassword.length);
}

function showOldpsw() {
  const passwordField = document.getElementById("oldPassword");
  const eyeIcon = document.getElementById("eyeOldPsw");

  if (passwordField.value.includes("*")) {
      passwordField.value = actualOldPassword;
      eyeIcon.classList.remove("fa-eye-slash");
      eyeIcon.classList.add("fa-eye");
  } else {
      passwordField.value = "*".repeat(actualOldPassword.length);
      eyeIcon.classList.remove("fa-eye");
      eyeIcon.classList.add("fa-eye-slash");
  }
}

// New Password Masking --(change password)
function maskNewPassword() {
  const passwordField = document.getElementById("newPassword");
  const input = passwordField.value;

  if (input.length > actualNewPassword.length) {
      actualNewPassword += input[input.length - 1];
  } else if (input.length < actualNewPassword.length) {
      actualNewPassword = actualNewPassword.slice(0, input.length);
  }

  passwordField.value = "*".repeat(actualNewPassword.length);
}

function showNewpsw() {
  const passwordField = document.getElementById("newPassword");
  const eyeIcon = document.getElementById("eyeNewPsw");

  if (passwordField.value.includes("*")) {
      passwordField.value = actualNewPassword;
      eyeIcon.classList.remove("fa-eye-slash");
      eyeIcon.classList.add("fa-eye");
  } else {
      passwordField.value = "*".repeat(actualNewPassword.length);
      eyeIcon.classList.remove("fa-eye");
      eyeIcon.classList.add("fa-eye-slash");
  }
}

// Confirm Password Masking --(change password)
function maskConfirmPassword() {
  const passwordField = document.getElementById("confirmPassword");
  const input = passwordField.value;

  if (input.length > actualConfirmPassword.length) {
      actualConfirmPassword += input[input.length - 1];
  } else if (input.length < actualConfirmPassword.length) {
      actualConfirmPassword = actualConfirmPassword.slice(0, input.length);
  }

  passwordField.value = "*".repeat(actualConfirmPassword.length);
}

function showConfirmpsw() {
  const passwordField = document.getElementById("confirmPassword");
  const eyeIcon = document.getElementById("eyeConfirmPsw");

  if (passwordField.value.includes("*")) {
      passwordField.value = actualConfirmPassword;
      eyeIcon.classList.remove("fa-eye-slash");
      eyeIcon.classList.add("fa-eye");
  } else {
      passwordField.value = "*".repeat(actualConfirmPassword.length);
      eyeIcon.classList.remove("fa-eye");
      eyeIcon.classList.add("fa-eye-slash");
  }
}



$(document).ready(function(){

  // width 1024px 
    
    if ($(window).width() < 1025) {
        $('.side-navbar').addClass('side-hide');
        $(".main-wrapper").addClass("main-width");
        $(".opnBtn").addClass("active");
       }
       else {
        $('.side-navbar').removeClass('side-hide');
        $(".main-wrapper").removeClass("main-width");
        $(".opnBtn").removeClass("active");
    }
    $(window).resize(function() {
      if ($(window).width() < 1025) {
            $('.side-navbar').addClass('side-hide');
            $(".main-wrapper").addClass("main-width");
            $(".opnBtn").addClass("active");
         }
         else {
            $('.side-navbar').removeClass('side-hide');
            $(".main-wrapper").removeClass("main-width");
            $(".opnBtn").removeClass("active");
        } 
    });

  // Menu toggle button

  $(".opnBtn").click(function(){
    $(this).toggleClass("active");
    $(".side-navbar").toggleClass("side-hide");
    $(".main-wrapper").toggleClass("main-width");
  });

  // $("#navbartoggleBtn").click(function(){
  //   $(this).toggleClass("active");
  //   $(".navbar_menu-wrapper").toggleClass("show");
  // });

  // profile nav     
    $("#profilenavBtn").click(function(){      
        $(".profile-list-dropdown").toggleClass("profile-drop");     
    });

});





document.addEventListener("DOMContentLoaded", function () {
    const TF = $('#timeFrom');
    const TT = $('#timeTo');
    const toError = $("#toError");

    TF.clockpicker({ placement: 'top',autoclose: true });
    TT.clockpicker({ placement: 'top',autoclose: true });

    TF.on("change", validateTime);
    TT.on("change", validateTime);

    function validateTime() {
        const fromValue = TF.val();
        const toValue = TT.val();

        // Replace the following with your own update logic (Livewire, Alpine, etc.)
        // e.g., Livewire.set('timeFrom', fromValue);
        // e.g., Livewire.set('timeTo', toValue);

        toError.addClass("d-none");

        if (fromValue && toValue) {
            if (toValue <= fromValue) {
                toError.removeClass("d-none");
                toError.text("To Time should be greater than From Time");
            }
        }
    }

    // If initializeSelectize is defined elsewhere, uncomment this:
    // if (typeof initializeSelectize === "function") {
    //     initializeSelectize();
    // }
});

const inputs = document.querySelectorAll('.otp_input');

inputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    const value = input.value;
    if (value.length === 1 && index < inputs.length - 1) {
      inputs[index + 1].focus();
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && input.value === '' && index > 0) {
      inputs[index - 1].focus();
    }
  });
});

  window.addEventListener("DOMContentLoaded", function () {
    const check1 = document.getElementById("check_1");
    const check2 = document.getElementById("check_2");
    const standardRates = document.querySelector(".standard_rates");
    const customRates = document.querySelector(".custom_rates");

    // Show initial state based on default checked radio
    if (check1.checked) {
      standardRates.style.display = "block";
      customRates.style.display = "none";
    }

    check1.addEventListener("change", function () {
      if (check1.checked) {
        standardRates.style.display = "block";
        customRates.style.display = "none";
      }
    });

    check2.addEventListener("change", function () {
      if (check2.checked) {
        customRates.style.display = "block";
        standardRates.style.display = "none";
      }
    });
  });


document
  .querySelectorAll('.swiper.explore-slider, .swiper.library-slider')
  .forEach(swiperEl => {

    // Find the nearest card container
    const outerCard = swiperEl.closest('.common-outer-card');

    // Find buttons inside the heading area
    const nextBtn = outerCard.querySelector('.swiper-button-next');
    const prevBtn = outerCard.querySelector('.swiper-button-prev');

    new Swiper(swiperEl, {
      direction: 'horizontal',
      loop: false,
      spaceBetween: 24,

      slidesPerView: 3,

      navigation: {
        nextEl: nextBtn,
        prevEl: prevBtn,
      },

      breakpoints: {
        0: {
          slidesPerView: 1.2,
        },
        480: {
          slidesPerView: 2,
        },
        768: {
          slidesPerView: 2.5,
        },
        1024: {
          slidesPerView: 3,
        },
        1280: {
          slidesPerView: 3,
        },
      },
    });
  });

const fileUpload = document.getElementById('uploadFile');

fileUpload.addEventListener('change', (event) => {
  const files = event.target.files;

  if (files.length > 0) {
    const imageSrc = URL.createObjectURL(files[0]);
    const imagePreviewElement = document.querySelector("#file-image-preview");
    imagePreviewElement.src = imageSrc;
  }
});
 





