---
title: "The Prototype Inheritance in JavaScript is not an Accident."
date: 2021-05-04
type: article
summary: "Thoughts on the JavaScript prototype: what it is, how the prototype chain works, and why prototype inheritance is a deliberate part of the language."
tags: [javascript, object, beginner, prototype]
---

I wonder why I had this gut feeling, when working with JavaScript, that prototype inheritance was an accident. After thinking about it, I realised it was for the following reasons:

- I had written other languages before coming to JavaScript, and those languages were mainly object-oriented or functional, like PHP, C++, Java and so on.
- Most of the material I read to learn JavaScript never got to prototypes until the end, after classes. By then I had written a fair bit of JavaScript the way I wrote other languages, before finding out it had its own inheritance mechanism.

In the ECMAScript specification, which JavaScript is based on, right after the primitive types are introduced, you are introduced to prototypes in the very next section, which talks about objects. Prototypes were critical to the people who wrote the ECMAScript specification.

## What is a prototype?

To understand what a prototype is, we must know some basic things about JavaScript.

First, apart from the primitive types, almost everything is an object. A function is simply a callable object. Even the primitive types have object versions: the `Number` object is the object version of the number primitive type.

![Code showing that functions and Number values are objects in JavaScript](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/jdz7dawbmwxo1w2cjvl0.png)

The second, and the more interesting one (in my opinion), is the use of **constructors**. (Please put your OOP brain aside for now; this has nothing to do with class constructors.) These constructors are functions which, when called with the `new` keyword, create a new object. The code inside the constructor is then run to initialise some or all of the object's properties.

Below is an example of a constructor. JavaScript has a lot of built-in constructors that we use; a major example is the `Date` function.

![An example constructor function in JavaScript](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/ebe31vqu09yt08humlb7.png)

- Every constructor has a property called **`prototype`**. This prototype is an object, which means you can set properties on it.

![Setting a height property on the constructor's prototype](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/zne7mdj79zut5pz64mn6.png)

- Objects created from the same constructor also have a **prototype**, which references (simply points to) the prototype of the constructor. They all point to the same prototype, meaning they all see and share the same **constructor prototype**. Continuing from the example above, they should all see the same value for `height`, since `height` is on the constructor prototype.

![Two objects created from the same constructor sharing the same height](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/jxly4ddk4t397sh2jkez.png)

As you can see from the result above, `object1` and `object2` have different names but the same height. The question then becomes: there is no `height` in the constructor, only on its prototype, so how did the JavaScript engine get the height right? This brings us to prototype-based inheritance.

## The prototype chain

- The **prototype chain** means that when you ask for a property on an object and the property is not on the object itself, JavaScript looks at the object's prototype, which in our example points to the constructor's prototype. Since that has a `height` property, its value is used as the height of the original object.

- Since the prototypes of objects are objects themselves, nothing stops you from pointing them to another object. Personally, I believe in letting the JavaScript engine manage prototype references, because I believe it was not meant to be used that way. Take, for example, the image below.

![Reading the prototype property on an object returns undefined, while on the constructor it returns the prototype object](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/3qixyj3m1055ywgz9im8.png)

Reading the `prototype` property on `object2` gives `undefined`, not because the prototype does not exist, but because you are not supposed to access it directly (my opinion). Note, however, that reading `prototype` on the constructor gives the prototype object. This is deliberate and not an accident.

- Constructors are like the base for other objects. Properties shared between objects should be on the constructor prototype. The prototypes of objects are an internal mechanism for inheritance in JavaScript, and you should avoid setting them directly.

> For an object's prototype, a special accessor property called `__proto__` was introduced by browsers, but it was not part of the core ECMAScript language spec. So please avoid using it in your code.

- Finally, if you follow the prototype chain down past the constructor prototype, it usually ends at the built-in `Object` type. This is where all the object functions we use, like `hasOwnProperty`, `toString` and `valueOf`, live.

![Following the prototype chain down to Object.prototype](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/i5j7kyz3y8x6mndn0omb.png)

As odd as it may seem, prototype inheritance in JavaScript is not an accident. It is how the language is built, and understanding it will help you write better JavaScript code.
