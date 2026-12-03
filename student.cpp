#include <iostream>
using namespace std;

struct student {
    int rno;
    char name[50];
    float marks;

    void getdata() {
        cout << "Enter roll number: ";
        cin >> rno;

        cout << "Enter name: ";
        cin >> name;

        cout << "Enter marks: ";
        cin >> marks;
    }

    void display() {
        cout << "Roll Number: " << rno << endl;
        cout << "Name: " << name << endl;
        cout << "Marks: " << marks << endl;
    }
};

int main() {
    student s;

    s.getdata();
    s.display();

    return 0;
}

