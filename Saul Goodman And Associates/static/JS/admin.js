const userList = document.querySelector(".userInfoCard ol");

if (userList) {
    fetch("/admin/users")
        .then((response) => response.json())
        .then((data) => {
            if (!data.success) return;
            data.users.forEach((user) => {
                const listItem = document.createElement("li");
                listItem.textContent = `${user.first_name} ${user.last_name} - ${user.email}`;
                userList.appendChild(listItem);
            });
        })
    }