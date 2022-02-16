'use strict';

module.exports  = {
    source: {
        include: [
            '../lib/'
        ]
    },
    opts: {
        recurse: true,
        tutorials: 'tutorials/',
        package: '../package.json',
        destination: '../gh-pages/docs',
        readme: 'index.md',
        template: 'node_modules/docdash'
    },
    templates: {
        default: {
            useLongnameInNav: true,
            staticFiles: {
                include: [
                    './tutorials/static',
                    '../dist'
                ]
            },
            layoutFile: './layout.tmpl'
        }
    },
    plugins: [
        'plugins/markdown'
    ],
    docdash: {
        typedefs: true,
        sectionOrder: [
            "Tutorials",
            "Interfaces",
            "Global",
            "Namespaces",
            "Classes",
            "Modules",
            "Externals",
            "Events",
            "Mixins"
        ],
        meta: {
            title: "Lens JS docs",
            description: "Pure javascript library for high quality image transforms like affine, perspective, arc" +
              " using algorithms from ImageMagick and incorporates reverse pixel mapping technique and elliptical" +
              " weighted average area re-sampling. Works in browsers and in Node.js.",
            keyword: "lens, javascript, image distortion, image transform, affine, perspective, arc image, reverse pixel" +
              " mapping, elliptical weighted average, re-sampling, super-sampling"
        },
        navLevel: 3,
        scopeInOutputPath: false,
        nameInOutputPath: false,
        versionInOutputPath: false,
        menu: {
            'Project Home': {
                href: '../',
                target: '_blank',
                class: 'menu-item'
            },
            'Playground': {
                href: '../#/playground',
                target: '_blank',
                class: 'menu-item'
            }
        }
    }
};