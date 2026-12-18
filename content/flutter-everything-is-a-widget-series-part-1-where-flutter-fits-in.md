---
title: "Flutter: Everything is a Widget Series - Part 1: Where Flutter fits in."
date: 2019-08-07
type: article
summary: "An introductory series to Flutter and some basic widgets. Part 1 looks at native and cross-platform development, and where Flutter fits in."
tags: [flutter, android, beginner, mobile, ios]
---

_Part 1 of the **Flutter: Everything is a Widget** series._

One of the main themes that quickly jumps out at you while using Flutter is that everything is a widget. The aim of this series is to help beginners understand this simple yet powerful concept and to introduce them to the basic widgets in Flutter.

To get more insight into Flutter, I decided to build a Twitter mobile app UI with the following constraints:

- Use only widgets that come out of the box in Flutter.
- Do not use external libraries.

Whenever I deviate from this, I will tell you and give a reason. Below is the result, and you can find the project at [github.com/topeomot2/twitter-ui-app](https://github.com/topeomot2/twitter-ui-app).

![Screenshots of the Twitter mobile app UI built with Flutter](https://thepracticaldev.s3.amazonaws.com/i/h87wtelb1tnj1sgzs2ct.jpeg)

Below is the list of widgets used. In this series we shall look at some basic concepts and then at each of these widgets.

- Container
- Column
- Row
- Text
- SizedBox
- Expanded
- Icon
- Divider
- Padding
- TextStyle
- Card
- Scaffold
- AppBar
- ListView
- ListTile
- CircleAvatar
- Drawer
- MaterialApp

An important feature of Flutter is its simplicity. Flutter is very simple, but also very powerful, and my aim in this series is to follow that same pattern and show its variety of use cases.

## Where do widgets come in?

To understand where widgets come in, we need to understand how development in Flutter works. To help, let's look at the two major ways applications have been developed for mobile platforms.

### Native development

In native development, you write code that uses the device OEM's widgets for display and talks directly to the device services for capabilities like Bluetooth, the camera and so on.

Did you notice? I said OEM widgets. That means you have to develop for each platform separately, in the languages chosen by the OEMs: primarily Java and Kotlin for Android, and Objective-C and Swift for iOS.

- **Pros:** there is more access to device capabilities.
- **Cons:** you have to develop separately for each platform.

### Cross-platform development

Cross-platform development has mostly meant HTML, JavaScript and CSS in a WebView. These WebViews cannot talk to the OEM widgets for UI, and definitely not to the device services.

This leads to the use of a JavaScript bridge, which acts as a layer between user code and the device capabilities. Because everything talks through a bridge, you can write once and let the JavaScript bridge do the work of talking to the native layer of whatever platform is underneath.

- **Pros:** faster development, since you build once and it works on both Android and iOS.
- **Cons:** it cannot fully use native device capabilities.

## So what does Flutter do?

It introduces another paradigm by taking the best of both worlds.

- Flutter uses the Dart programming language, which is compiled into native ARM code. This means apps built with Flutter have full access to device services and capabilities.

- To deal with the different OEM widgets, Flutter avoids OEM widgets entirely and builds its own widgets using its own renderer. You get widgets that look and feel like the native OEM widgets and adapt to their respective platforms.

- These widgets are so customizable that you can build an experience totally different from the normal OEM look and feel. It is all up to you.

So Flutter gives you native capabilities while doing cross-platform development. The backbone of building Flutter apps is the widget, and we shall look at widgets in greater detail in the coming articles in this series.
